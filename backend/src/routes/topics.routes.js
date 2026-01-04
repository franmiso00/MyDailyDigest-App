const express = require('express');
const { body } = require('express-validator');
const topicsController = require('../controllers/topics.controller');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validation');

const router = express.Router();

// Validaciones
const updateTopicsValidation = [
  body('topics')
    .isArray()
    .withMessage('Topics debe ser un array')
    .custom((topics) => {
      if (!Array.isArray(topics)) return false;
      return topics.every((t) => typeof t === 'string' && t.length > 0);
    })
    .withMessage('Cada topic debe ser un string no vacío'),
];

// Lista completa y sugerencias pueden ser públicas
router.get('/', apiLimiter, topicsController.getTopics);
router.get('/suggestions', apiLimiter, topicsController.getSuggestions);

// Rutas de usuario requieren autenticación
router.get('/user', auth, apiLimiter, topicsController.getUserTopics);
router.put('/user', auth, updateTopicsValidation, validate, topicsController.updateUserTopics);

module.exports = router;

