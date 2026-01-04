const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validation');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);
router.use(apiLimiter);

// Validaciones para actualizar preferencias
const updatePreferencesValidation = [
  body('frequency').optional().isIn(['daily', 'weekly']).withMessage('Frecuencia inválida'),
  body('deliveryHour').optional().isInt({ min: 0, max: 23 }).withMessage('Hora inválida (0-23)'),
  body('deliveryDays')
    .optional()
    .isArray()
    .withMessage('Días debe ser un array')
    .custom((days) => {
      if (!Array.isArray(days)) return false;
      return days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6);
    })
    .withMessage('Días deben ser números entre 0 y 6'),
  body('maxNews').optional().isInt({ min: 1, max: 50 }).withMessage('Límite de noticias inválido (1-50)'),
  body('template')
    .optional()
    .isIn(['minimalista', 'magazine', 'resumen-ia'])
    .withMessage('Plantilla inválida'),
];

// Validaciones para actualizar perfil
const updateProfileValidation = [
  body('email').optional().isEmail().withMessage('Email inválido'),
  body('language')
    .optional()
    .isIn(['es', 'en', 'fr', 'de', 'it', 'pt', 'ca', 'eu', 'gl'])
    .withMessage('Idioma inválido'),
];

router.get('/profile', userController.getProfile);
router.put('/profile', updateProfileValidation, validate, userController.updateProfile);
router.get('/preferences', userController.getPreferences);
router.put('/preferences', updatePreferencesValidation, validate, userController.updatePreferences);

module.exports = router;

