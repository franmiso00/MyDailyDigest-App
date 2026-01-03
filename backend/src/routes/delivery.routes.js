const express = require('express');
const { body } = require('express-validator');
const deliveryController = require('../controllers/delivery.controller');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validation');

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(auth);
router.use(apiLimiter);

// Validaciones para actualizar configuración
const updateConfigValidation = [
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

router.get('/config', deliveryController.getConfig);
router.put('/config', updateConfigValidation, validate, deliveryController.updateConfig);
router.post('/test', deliveryController.sendTestEmail);

module.exports = router;

