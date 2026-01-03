const express = require('express');
const { body } = require('express-validator');
const n8nController = require('../controllers/n8n.controller');
const n8nAuth = require('../middleware/n8nAuth');
const validate = require('../middleware/validation');

const router = express.Router();

// Todas las rutas de n8n requieren autenticación con API Key
router.use(n8nAuth);

// Validaciones para log-delivery
const logDeliveryValidation = [
  body('userId').notEmpty().withMessage('userId requerido'),
  body('status').isIn(['success', 'failed']).withMessage('Status debe ser "success" o "failed"'),
  body('itemsCount').isInt({ min: 0 }).withMessage('itemsCount debe ser un número entero'),
  body('sentAt').optional().isISO8601().withMessage('sentAt debe ser una fecha válida'),
  body('error').optional().isString().withMessage('error debe ser un string'),
];

router.get('/users-due', n8nController.getUsersDue);
router.get('/users/:userId/sources', n8nController.getUserSources);
router.post('/log-delivery', logDeliveryValidation, validate, n8nController.logDelivery);

module.exports = router;

