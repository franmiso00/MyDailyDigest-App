const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Obtener usuarios que deben recibir newsletter en esta hora
 * CRÍTICO: Formato debe coincidir exactamente con lo que espera n8n
 */
exports.getUsersDue = async (req, res) => {
  try {
    const hour = parseInt(req.query.hour, 10) || new Date().getUTCHours();
    const currentDay = new Date().getUTCDay(); // 0=Dom, 1=Lun, ..., 6=Sab

    // Obtener todos los usuarios con preferencias
    // Nota: No filtramos por emailVerified porque Clerk maneja la verificación de email
    // Si un usuario está en la BD, significa que fue creado por Clerk y su email está verificado
    const users = await prisma.user.findMany({
      where: {
        preferences: {
          isNot: null,
        },
      },
      include: {
        preferences: true,
      },
    });

    const usersDue = [];

    for (const user of users) {
      const prefs = user.preferences;

      if (!prefs) continue;

      // Verificar si debe recibir email en esta hora
      let shouldSend = false;

      if (prefs.frequency === 'daily') {
        shouldSend = prefs.deliveryHour === hour;
      } else if (prefs.frequency === 'weekly') {
        shouldSend = prefs.deliveryHour === hour && prefs.deliveryDays.includes(currentDay);
      }

      if (shouldSend) {
        // Obtener tópicos del usuario (como slugs)
        const userTopics = await prisma.userTopic.findMany({
          where: { userId: user.id },
          include: {
            topic: {
              select: {
                slug: true,
              },
            },
          },
        });

        const topics = userTopics.map((ut) => ut.topic.slug);

        // IMPORTANTE: n8n espera delivery_hour (snake_case), no deliveryHour
        // También retornar sources como array vacío (n8n los obtiene después)
        usersDue.push({
          userId: user.id,
          email: user.email,
          frequency: prefs.frequency,
          delivery_hour: prefs.deliveryHour, // Transformación crítica: camelCase -> snake_case
          max_news: prefs.maxNews, // También transformar maxNews
          template: prefs.template,
          topics: topics, // Array de slugs
          sources: [], // Array vacío (n8n obtiene sources por separado)
        });
      }
    }

    logger.info('Users due retrieved', { hour, currentDay, count: usersDue.length });

    // Retornar array directamente (n8n espera array, no objeto)
    res.json(usersDue);
  } catch (error) {
    logger.error('Error getting users due', { error: error.message });
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};

/**
 * Obtener fuentes RSS del usuario
 * Formato esperado por n8n
 */
exports.getUserSources = async (req, res) => {
  try {
    const { userId } = req.params;

    const userSources = await prisma.userSource.findMany({
      where: { userId },
      include: {
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            category: true,
          },
        },
      },
    });

    const sources = userSources.map((us) => ({
      id: us.source.id,
      name: us.source.name,
      url: us.source.url,
      category: us.source.category,
    }));

    res.json({ sources });
  } catch (error) {
    logger.error('Error getting user sources', { error: error.message, userId: req.params.userId });
    res.status(500).json({ error: 'Error al obtener fuentes' });
  }
};

/**
 * Registrar entrega de newsletter
 */
exports.logDelivery = async (req, res) => {
  try {
    const { userId, sentAt, status, itemsCount, error: errorMessage } = req.body;

    // Validaciones
    if (!userId || !status || itemsCount === undefined) {
      return res.status(400).json({ error: 'Faltan campos requeridos: userId, status, itemsCount' });
    }

    if (!['success', 'failed'].includes(status)) {
      return res.status(400).json({ error: 'Status debe ser "success" o "failed"' });
    }

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    // Crear log de entrega
    await prisma.deliveryLog.create({
      data: {
        userId,
        sentAt: sentAt ? new Date(sentAt) : new Date(),
        status,
        itemsCount: parseInt(itemsCount, 10),
        error: errorMessage || null,
      },
    });

    logger.info('Delivery logged', { userId, status, itemsCount });

    res.status(201).json({ message: 'Delivery registrado' });
  } catch (error) {
    logger.error('Error logging delivery', { error: error.message });
    res.status(500).json({ error: 'Error al registrar delivery' });
  }
};

