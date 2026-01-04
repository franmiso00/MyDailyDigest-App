const express = require('express');
const clerkController = require('../controllers/clerk.controller');

const router = express.Router();

// Webhook de Clerk para sincronizar usuarios
// IMPORTANTE: Esta ruta debe estar configurada en Clerk Dashboard
// y debe recibir eventos: user.created, user.updated, user.deleted
// Nota: El body raw se maneja en app.js antes del JSON parser
router.post('/webhooks/clerk', clerkController.handleWebhook);

module.exports = router;

