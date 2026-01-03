const fetch = require('node-fetch');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Valida una URL RSS llamando al webhook de n8n
 */
async function validateRSSUrl(url) {
  if (!config.n8nWebhookUrl) {
    logger.warn('N8N webhook URL not configured');
    return {
      valid: false,
      message: 'Servicio de validación no disponible',
    };
  }

  try {
    const response = await fetch(`${config.n8nWebhookUrl}/validate-rss`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.n8nApiKey}`,
      },
      body: JSON.stringify({ url }),
      timeout: 10000,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    logger.error('Error validating RSS URL', { error: error.message, url });
    return {
      valid: false,
      message: 'Error al validar la URL RSS',
    };
  }
}

/**
 * Envía solicitud de email de prueba a n8n
 */
async function sendTestEmailRequest(userId) {
  if (!config.n8nWebhookUrl) {
    logger.warn('N8N webhook URL not configured');
    return {
      success: false,
      message: 'Servicio de email no disponible',
    };
  }

  try {
    const response = await fetch(`${config.n8nWebhookUrl}/test-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.n8nApiKey}`,
      },
      body: JSON.stringify({ userId }),
      timeout: 10000,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    logger.error('Error sending test email request', { error: error.message, userId });
    return {
      success: false,
      message: 'Error al enviar email de prueba',
    };
  }
}

module.exports = {
  validateRSSUrl,
  sendTestEmailRequest,
};

