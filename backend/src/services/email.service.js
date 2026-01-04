const fetch = require('node-fetch');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Envía email de verificación usando n8n webhook
 */
async function sendVerificationEmail(email, verificationToken) {
  const verificationUrl = `${config.frontendUrl}/verify-email?token=${verificationToken}`;

  if (!config.n8nTransactionalWebhookUrl) {
    logger.warn('N8N transactional webhook URL not configured. Email would be sent:', {
      to: email,
      subject: 'Verifica tu email - MyDailyDigest',
      verificationUrl,
    });
    return;
  }

  const emailData = {
    emailType: 'verification',
    to: email,
    subject: 'Verifica tu email - MyDailyDigest',
    verificationUrl,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1 style="color: #2C5AA0;">Bienvenido a MyDailyDigest</h1>
          <p>Gracias por registrarte. Por favor, verifica tu dirección de email haciendo clic en el siguiente enlace:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #2C5AA0; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 4px; display: inline-block;">
              Verificar Email
            </a>
          </p>
          <p>O copia y pega este enlace en tu navegador:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p style="margin-top: 30px; font-size: 12px; color: #999;">
            Si no creaste esta cuenta, puedes ignorar este email.
          </p>
        </div>
      </body>
      </html>
    `,
    text: `Verifica tu email visitando: ${verificationUrl}`,
  };

  try {
    const response = await fetch(config.n8nTransactionalWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`n8n webhook returned ${response.status}: ${errorText}`);
    }

    logger.info('Verification email sent via n8n', { to: email });
  } catch (error) {
    logger.error('Error sending verification email via n8n', { error: error.message, to: email });
    throw error;
  }
}

module.exports = {
  sendVerificationEmail,
};

