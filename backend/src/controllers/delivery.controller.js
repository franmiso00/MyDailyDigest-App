const prisma = require('../config/database');
const rssService = require('../services/rss.service');
const logger = require('../utils/logger');

/**
 * Obtener configuración de entrega
 */
exports.getConfig = async (req, res) => {
  try {
    let preferences = await prisma.preferences.findUnique({
      where: { userId: req.user.id },
    });

    // Crear preferencias por defecto si no existen
    if (!preferences) {
      preferences = await prisma.preferences.create({
        data: {
          userId: req.user.id,
          frequency: 'weekly',
          deliveryHour: 8,
          deliveryDays: [1, 3],
          maxNews: 10,
          template: 'minimalista',
        },
      });
    }

    res.json({
      frequency: preferences.frequency,
      deliveryHour: preferences.deliveryHour,
      deliveryDays: preferences.deliveryDays,
      maxNews: preferences.maxNews,
      template: preferences.template,
    });
  } catch (error) {
    logger.error('Error getting delivery config', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al obtener configuración' });
  }
};

/**
 * Actualizar configuración de entrega
 */
exports.updateConfig = async (req, res) => {
  try {
    const { frequency, deliveryHour, deliveryDays, maxNews, template } = req.body;

    // Validaciones
    if (frequency && !['daily', 'weekly'].includes(frequency)) {
      return res.status(400).json({ error: 'Frecuencia debe ser "daily" o "weekly"' });
    }

    if (deliveryHour !== undefined && (deliveryHour < 0 || deliveryHour > 23)) {
      return res.status(400).json({ error: 'Hora de entrega debe estar entre 0 y 23' });
    }

    if (deliveryDays && (!Array.isArray(deliveryDays) || deliveryDays.some((d) => d < 0 || d > 6))) {
      return res.status(400).json({ error: 'Días de entrega deben ser un array de números entre 0 y 6' });
    }

    if (maxNews !== undefined && (maxNews < 1 || maxNews > 50)) {
      return res.status(400).json({ error: 'Límite de noticias debe estar entre 1 y 50' });
    }

    if (template && !['minimalista', 'magazine', 'resumen-ia'].includes(template)) {
      return res.status(400).json({ error: 'Plantilla inválida' });
    }

    // Validar que si es weekly, tenga al menos un día
    if (frequency === 'weekly' && deliveryDays && deliveryDays.length === 0) {
      return res.status(400).json({ error: 'Debe seleccionar al menos un día para frecuencia semanal' });
    }

    // Actualizar o crear preferencias
    const preferences = await prisma.preferences.upsert({
      where: { userId: req.user.id },
      update: {
        ...(frequency && { frequency }),
        ...(deliveryHour !== undefined && { deliveryHour }),
        ...(deliveryDays && { deliveryDays }),
        ...(maxNews !== undefined && { maxNews }),
        ...(template && { template }),
      },
      create: {
        userId: req.user.id,
        frequency: frequency || 'weekly',
        deliveryHour: deliveryHour !== undefined ? deliveryHour : 8,
        deliveryDays: deliveryDays || [1, 3],
        maxNews: maxNews !== undefined ? maxNews : 10,
        template: template || 'minimalista',
      },
    });

    logger.info('Delivery config updated', { userId: req.user.id });

    res.json({
      message: 'Configuración actualizada',
      config: {
        frequency: preferences.frequency,
        deliveryHour: preferences.deliveryHour,
        deliveryDays: preferences.deliveryDays,
        maxNews: preferences.maxNews,
        template: preferences.template,
      },
    });
  } catch (error) {
    logger.error('Error updating delivery config', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al actualizar configuración' });
  }
};

/**
 * Enviar email de prueba
 */
exports.sendTestEmail = async (req, res) => {
  try {
    const userId = req.user.id;

    // Llamar a webhook de n8n para test email
    const result = await rssService.sendTestEmailRequest(userId);

    if (!result.success) {
      return res.status(500).json({
        error: result.message || 'Error al enviar email de prueba',
      });
    }

    logger.info('Test email requested', { userId });

    res.json({ message: 'Email de prueba enviado' });
  } catch (error) {
    logger.error('Error sending test email', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al enviar email de prueba' });
  }
};

