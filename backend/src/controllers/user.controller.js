const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Obtener perfil del usuario
 */
exports.getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        language: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Error getting profile', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
};

/**
 * Actualizar perfil del usuario
 */
exports.updateProfile = async (req, res) => {
  try {
    const { email, language } = req.body;

    // Validaciones
    const validLanguages = ['es', 'en', 'fr', 'de', 'it', 'pt', 'ca', 'eu', 'gl'];
    if (language && !validLanguages.includes(language)) {
      return res.status(400).json({ 
        error: `Idioma inválido. Idiomas válidos: ${validLanguages.join(', ')}` 
      });
    }

    // Construir objeto de actualización
    const updateData = {};
    if (email) {
      // Verificar que el email no esté en uso por otro usuario
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });
      if (existingUser && existingUser.id !== req.user.id) {
        return res.status(400).json({ error: 'El email ya está en uso' });
      }
      updateData.email = email;
    }
    if (language) {
      updateData.language = language;
    }

    // Actualizar usuario
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        language: true,
        createdAt: true,
      },
    });

    logger.info('Profile updated', { userId: req.user.id });

    res.json(user);
  } catch (error) {
    logger.error('Error updating profile', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al actualizar perfil' });
  }
};

/**
 * Obtener preferencias del usuario
 */
exports.getPreferences = async (req, res) => {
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
          deliveryDays: [1, 3], // Lunes y Miércoles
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
    logger.error('Error getting preferences', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al obtener preferencias' });
  }
};

/**
 * Actualizar preferencias del usuario
 */
exports.updatePreferences = async (req, res) => {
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

    logger.info('Preferences updated', { userId: req.user.id });

    res.json({
      message: 'Preferencias actualizadas',
      preferences: {
        frequency: preferences.frequency,
        deliveryHour: preferences.deliveryHour,
        deliveryDays: preferences.deliveryDays,
        maxNews: preferences.maxNews,
        template: preferences.template,
      },
    });
  } catch (error) {
    logger.error('Error updating preferences', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al actualizar preferencias' });
  }
};

