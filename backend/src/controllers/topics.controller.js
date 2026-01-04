const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Obtener lista completa de tópicos con estructura jerárquica y contadores
 * Query params: category (opcional), search (opcional)
 */
exports.getTopics = async (req, res) => {
  try {
    const { category, search } = req.query;

    // Construir filtro where
    const where = {};

    // Filtrar por categoría si se proporciona
    if (category && category !== 'all') {
      where.category = category;
    }

    // Filtrar por búsqueda si se proporciona
    if (search && search.trim()) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }

    const topics = await prisma.topic.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { parent: 'asc' },
        { name: 'asc' },
      ],
    });

    // Contar fuentes por tópico (por ahora retornamos 0, se puede mejorar con relación real)
    // TODO: Implementar contador real cuando haya relación entre tópicos y fuentes
    const topicsWithCounts = topics.map((topic) => ({
      ...topic,
      sourceCount: 0, // Placeholder, se puede calcular basado en categoría
    }));

    res.json({ topics: topicsWithCounts });
  } catch (error) {
    logger.error('Error getting topics', { error: error.message });
    res.status(500).json({ error: 'Error al obtener tópicos' });
  }
};

/**
 * Obtener tópicos del usuario (retorna array de slugs)
 * Si el usuario no tiene tópicos, retorna tópicos predefinidos por defecto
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

    let topics = userTopics.map((ut) => ut.topic.slug);

    // Si el usuario no tiene tópicos, retornar tópicos predefinidos por defecto
    if (topics.length === 0) {
      logger.info('User has no topics, returning default predefined topics', { userId: req.user.id });
      
      // Obtener tópicos populares por defecto (nivel 1, sin parent)
      // Usamos algunos tópicos populares: ai, software-digital, startups
      const defaultTopicSlugs = [
        'ai', // Inteligencia Artificial
        'software-digital', // Software y Productos Digitales
        'startups', // Startups
      ];

      const defaultTopics = await prisma.topic.findMany({
        where: {
          slug: { in: defaultTopicSlugs },
        },
        select: {
          slug: true,
        },
      });

      // Si no encontramos los tópicos específicos, tomar los primeros 3 tópicos de nivel 1
      if (defaultTopics.length === 0) {
        const fallbackTopics = await prisma.topic.findMany({
          where: {
            parent: null,
          },
          take: 3,
          select: {
            slug: true,
          },
          orderBy: { name: 'asc' },
        });
        topics = fallbackTopics.map((t) => t.slug);
      } else {
        topics = defaultTopics.map((t) => t.slug);
      }
    }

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

/**
 * Obtener sugerencias de tópicos basadas en selecciones
 * Query params: selected (array de slugs de tópicos seleccionados)
 */
exports.getSuggestions = async (req, res) => {
  try {
    const { selected } = req.query;
    const selectedSlugs = Array.isArray(selected) ? selected : selected ? [selected] : [];

    if (selectedSlugs.length === 0) {
      // Si no hay selecciones, retornar tópicos populares (nivel 1, sin parent)
      const popularTopics = await prisma.topic.findMany({
        where: {
          parent: null,
        },
        take: 5,
        orderBy: { name: 'asc' },
      });
      return res.json({ suggestions: popularTopics });
    }

    // Obtener categorías y parents de los tópicos seleccionados
    const selectedTopics = await prisma.topic.findMany({
      where: {
        slug: { in: selectedSlugs },
      },
      select: { category: true, parent: true },
    });

    const categories = [...new Set(selectedTopics.map((t) => t.category))];
    const parents = selectedTopics.filter((t) => t.parent).map((t) => t.parent);

    // Sugerir tópicos relacionados (misma categoría o mismo parent) que no estén seleccionados
    const suggestions = await prisma.topic.findMany({
      where: {
        OR: [
          { category: { in: categories } },
          { parent: { in: parents } },
        ],
        slug: { notIn: selectedSlugs },
      },
      take: 5,
      orderBy: { name: 'asc' },
    });

    res.json({ suggestions });
  } catch (error) {
    logger.error('Error getting topic suggestions', { error: error.message });
    res.status(500).json({ error: 'Error al obtener sugerencias' });
  }
};

