const prisma = require('../config/database');
const rssService = require('../services/rss.service');
const logger = require('../utils/logger');
const { isValidUrl } = require('../utils/helpers');

/**
 * Obtener catálogo de fuentes predefinidas
 * Query params: category (opcional), search (opcional)
 */
exports.getCatalog = async (req, res) => {
  try {
    const { category, search } = req.query;

    // Construir filtro where
    const where = {
      isPredefined: true,
    };

    // Filtrar por categoría si se proporciona
    if (category && category !== 'all') {
      where.category = category;
    }

    // Filtrar por búsqueda si se proporciona
    if (search && search.trim()) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { url: { contains: search, mode: 'insensitive' } },
      ];
    }

    const sources = await prisma.source.findMany({
      where,
      select: {
        id: true,
        name: true,
        url: true,
        category: true,
        logo: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json({ sources });
  } catch (error) {
    logger.error('Error getting catalog', { error: error.message });
    res.status(500).json({ error: 'Error al obtener catálogo' });
  }
};

/**
 * Obtener fuentes del usuario
 * Si el usuario no tiene fuentes, retorna fuentes predefinidas por defecto
 */
exports.getUserSources = async (req, res) => {
  try {
    const userSources = await prisma.userSource.findMany({
      where: { userId: req.user.id },
      include: {
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            category: true,
            logo: true,
          },
        },
      },
    });

    let sources = userSources.map((us) => us.source);

    // Si el usuario no tiene fuentes, retornar fuentes predefinidas por defecto
    if (sources.length === 0) {
      logger.info('User has no sources, returning default predefined sources', { userId: req.user.id });
      
      // Obtener fuentes predefinidas populares por defecto
      // Usamos algunas fuentes populares: Xataka, El País, TechCrunch
      const defaultSourceUrls = [
        'https://feeds.weblogssl.com/xataka2', // Xataka
        'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada', // El País
        'https://techcrunch.com/feed/', // TechCrunch
      ];

      const defaultSources = await prisma.source.findMany({
        where: {
          url: { in: defaultSourceUrls },
          isPredefined: true,
        },
        select: {
          id: true,
          name: true,
          url: true,
          category: true,
          logo: true,
        },
        orderBy: { name: 'asc' },
      });

      // Si no encontramos las fuentes específicas, tomar las primeras 3 predefinidas
      if (defaultSources.length === 0) {
        const fallbackSources = await prisma.source.findMany({
          where: { isPredefined: true },
          take: 3,
          select: {
            id: true,
            name: true,
            url: true,
            category: true,
            logo: true,
          },
          orderBy: { name: 'asc' },
        });
        sources = fallbackSources;
      } else {
        sources = defaultSources;
      }
    }

    res.json({ sources });
  } catch (error) {
    logger.error('Error getting user sources', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al obtener fuentes' });
  }
};

/**
 * Añadir fuente al usuario
 */
exports.addSource = async (req, res) => {
  try {
    const { sourceId, url, name } = req.body;

    // Verificar límite de fuentes (MVP: 3)
    const userSourcesCount = await prisma.userSource.count({
      where: { userId: req.user.id },
    });

    if (userSourcesCount >= 3) {
      return res.status(400).json({ error: 'Límite de fuentes alcanzado (máximo 3)' });
    }

    let source;

    if (sourceId) {
      // Fuente predefinida
      source = await prisma.source.findUnique({
        where: { id: sourceId },
      });

      if (!source) {
        return res.status(404).json({ error: 'Fuente no encontrada' });
      }

      // Verificar si ya está añadida
      const existing = await prisma.userSource.findUnique({
        where: {
          userId_sourceId: {
            userId: req.user.id,
            sourceId: source.id,
          },
        },
      });

      if (existing) {
        return res.status(400).json({ error: 'La fuente ya está añadida' });
      }
    } else if (url && name) {
      // Fuente personalizada
      if (!isValidUrl(url)) {
        return res.status(400).json({ error: 'URL inválida' });
      }

      // Verificar si la URL ya existe
      const existingSource = await prisma.source.findUnique({
        where: { url },
      });

      if (existingSource) {
        // Si existe, verificar si el usuario ya la tiene
        const existing = await prisma.userSource.findUnique({
          where: {
            userId_sourceId: {
              userId: req.user.id,
              sourceId: existingSource.id,
            },
          },
        });

        if (existing) {
          return res.status(400).json({ error: 'La fuente ya está añadida' });
        }

        source = existingSource;
      } else {
        // Crear nueva fuente personalizada
        source = await prisma.source.create({
          data: {
            name,
            url,
            category: 'custom',
            isPredefined: false,
          },
        });
      }
    } else {
      return res.status(400).json({ error: 'Se requiere sourceId o (url y name)' });
    }

    // Añadir fuente al usuario
    await prisma.userSource.create({
      data: {
        userId: req.user.id,
        sourceId: source.id,
      },
    });

    logger.info('Source added', { userId: req.user.id, sourceId: source.id });

    res.status(201).json({
      message: 'Fuente añadida',
      source: {
        id: source.id,
        name: source.name,
        url: source.url,
        category: source.category,
      },
    });
  } catch (error) {
    logger.error('Error adding source', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al añadir fuente' });
  }
};

/**
 * Eliminar fuente del usuario
 */
exports.removeSource = async (req, res) => {
  try {
    const { sourceId } = req.params;

    const userSource = await prisma.userSource.findUnique({
      where: {
        userId_sourceId: {
          userId: req.user.id,
          sourceId,
        },
      },
    });

    if (!userSource) {
      return res.status(404).json({ error: 'Fuente no encontrada' });
    }

    await prisma.userSource.delete({
      where: {
        userId_sourceId: {
          userId: req.user.id,
          sourceId,
        },
      },
    });

    logger.info('Source removed', { userId: req.user.id, sourceId });

    res.json({ message: 'Fuente eliminada' });
  } catch (error) {
    logger.error('Error removing source', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Error al eliminar fuente' });
  }
};

/**
 * Validar URL RSS
 */
exports.validateRSS = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL requerida' });
    }

    if (!isValidUrl(url)) {
      return res.status(400).json({
        valid: false,
        message: 'URL inválida',
      });
    }

    // Llamar a n8n webhook para validación
    const validation = await rssService.validateRSSUrl(url);

    res.json(validation);
  } catch (error) {
    logger.error('Error validating RSS', { error: error.message, url: req.body.url });
    res.status(400).json({
      valid: false,
      message: 'URL RSS inválida o no accesible',
    });
  }
};

/**
 * Obtener sugerencias de fuentes basadas en selecciones
 * Query params: selected (array de IDs de fuentes seleccionadas)
 */
exports.getSuggestions = async (req, res) => {
  try {
    const { selected } = req.query;
    const selectedIds = Array.isArray(selected) ? selected : selected ? [selected] : [];

    if (selectedIds.length === 0) {
      // Si no hay selecciones, retornar fuentes populares (por categoría más común)
      const popularSources = await prisma.source.findMany({
        where: { isPredefined: true },
        take: 5,
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          url: true,
          category: true,
          logo: true,
        },
      });
      return res.json({ suggestions: popularSources });
    }

    // Obtener categorías de las fuentes seleccionadas
    const selectedSources = await prisma.source.findMany({
      where: {
        id: { in: selectedIds },
        isPredefined: true,
      },
      select: { category: true },
    });

    const categories = [...new Set(selectedSources.map((s) => s.category))];

    // Sugerir fuentes de las mismas categorías que no estén seleccionadas
    const suggestions = await prisma.source.findMany({
      where: {
        isPredefined: true,
        category: { in: categories },
        id: { notIn: selectedIds },
      },
      take: 5,
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        url: true,
        category: true,
        logo: true,
      },
    });

    res.json({ suggestions });
  } catch (error) {
    logger.error('Error getting suggestions', { error: error.message });
    res.status(500).json({ error: 'Error al obtener sugerencias' });
  }
};

