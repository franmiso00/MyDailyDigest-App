const config = require('../config/env');
const logger = require('../utils/logger');

const n8nAuth = (req, res, next) => {
  const apiKey = req.header('Authorization')?.replace('Bearer ', '');

  if (!apiKey || apiKey !== config.n8nApiKey) {
    logger.warn('Unauthorized n8n request attempt', {
      ip: req.ip,
      path: req.path,
      hasKey: !!apiKey,
    });
    return res.status(403).json({ error: 'No autorizado' });
  }

  next();
};

module.exports = n8nAuth;

