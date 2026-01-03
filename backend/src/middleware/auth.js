const jwt = require('jsonwebtoken');
const config = require('../config/env');
const logger = require('../utils/logger');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = { id: decoded.userId };

    next();
  } catch (error) {
    logger.warn('Invalid token attempt', { error: error.message, path: req.path });
    res.status(401).json({ error: 'Token inválido' });
  }
};

module.exports = auth;

