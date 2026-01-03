const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Obtener lista completa de tópicos
 */
exports.getTopics = async (req, res) => {
  try {
    const topics = await prisma.topic.findMany({
      orderBy: [
        { category: 'asc' },
        { parent: 'asc' },
        { name: 'asc' },
      ],
    });

    res.json({ topics });
  } catch (error) {
    logger.error('Error getting topics', { error: error.message });
    res.status(500).json({ error: 'Error al obtener tópicos' });
  }
};

/**
 * Obtener tópicos del usuario (retorna array de slugs)
 */
exports.getUserTopics = async (req, res) => {
  try {
    const userTopics = await prisma.userTopic.findMany({
      where: { userId: req.user.id },
      include: {
        topic: {
          select: {
            slug: true,
          },
        },
      },
    });

    const topics = userTopics.map((ut) => ut.topic.slug);

    res.json({ topics });
  } catch (error) {
    logger.error('Error getting user topics', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al obtener tópicos' });
  }
};

/**
 * Actualizar tópicos del usuario
 */
exports.updateUserTopics = async (req, res) => {
  try {
    const { topics } = req.body;

    if (!Array.isArray(topics)) {
      return res.status(400).json({ error: 'Topics debe ser un array' });
    }

    // Validar que todos los slugs existan
    const existingTopics = await prisma.topic.findMany({
      where: {
        slug: {
          in: topics,
        },
      },
    });

    if (existingTopics.length !== topics.length) {
      const existingSlugs = existingTopics.map((t) => t.slug);
      const invalidSlugs = topics.filter((slug) => !existingSlugs.includes(slug));
      return res.status(400).json({
        error: 'Algunos tópicos no existen',
        invalidSlugs,
      });
    }

    // Eliminar tópicos actuales del usuario
    await prisma.userTopic.deleteMany({
      where: { userId: req.user.id },
    });

    // Añadir nuevos tópicos
    if (topics.length > 0) {
      await prisma.userTopic.createMany({
        data: topics.map((slug) => {
          const topic = existingTopics.find((t) => t.slug === slug);
          return {
            userId: req.user.id,
            topicId: topic.id,
          };
        }),
      });
    }

    logger.info('User topics updated', { userId: req.user.id, topicsCount: topics.length });

    res.json({
      message: 'Tópicos actualizados',
      topics,
    });
  } catch (error) {
    logger.error('Error updating user topics', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al actualizar tópicos' });
  }
};

