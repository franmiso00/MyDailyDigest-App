const express = require('express');
const { body } = require('express-validator');
const sourcesController = require('../controllers/sources.controller');
const auth = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validation');

const router = express.Router();

// Validaciones
const addSourceValidation = [
  body('sourceId')
    .optional()
    .isString()
    .withMessage('sourceId debe ser un string'),
  body('url')
    .optional()
    .isURL()
    .withMessage('URL inválida'),
  body('name')
    .optional()
    .isString()
    .isLength({ min: 1, max: 200 })
    .withMessage('Nombre inválido'),
  body().custom((value) => {
    // Debe tener sourceId o (url y name)
    if (value.sourceId) return true;
    if (value.url && value.name) return true;
    return false;
  }).withMessage('Se requiere sourceId o (url y name)'),
];

const validateRSSValidation = [
  body('url').isURL().withMessage('URL inválida'),
];

// Catálogo y sugerencias son públicos
router.get('/catalog', sourcesController.getCatalog);
router.get('/suggestions', sourcesController.getSuggestions);

// Resto de rutas requieren autenticación
router.use(apiLimiter);
router.get('/user', auth, sourcesController.getUserSources);
router.post('/', auth, addSourceValidation, validate, sourcesController.addSource);
router.delete('/:sourceId', auth, sourcesController.removeSource);
router.post('/validate', auth, validateRSSValidation, validate, sourcesController.validateRSS);

module.exports = router;

