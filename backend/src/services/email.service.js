const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('../utils/logger');

let transporter = null;

// Inicializar transporter solo si hay configuración SMTP
if (config.smtp.host && config.smtp.user && config.smtp.password) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: parseInt(config.smtp.port, 10) || 587,
    secure: false,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.password,
    },
  });
} else {
  logger.warn('SMTP not configured. Email service will log instead of sending.');
}

/**
 * Envía email de verificación
 */
async function sendVerificationEmail(email, verificationToken) {
  const verificationUrl = `${config.frontendUrl}/verify-email?token=${verificationToken}`;

  const mailOptions = {
    from: config.smtp.fromEmail || 'noreply@mydailydigest.com',
    to: email,
    subject: 'Verifica tu email - MyDailyDigest',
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

  if (!transporter) {
    logger.info('Email would be sent (SMTP not configured):', {
      to: email,
      subject: mailOptions.subject,
      verificationUrl,
    });
    return;
  }

  try {
    await transporter.sendMail(mailOptions);
    logger.info('Verification email sent', { to: email });
  } catch (error) {
    logger.error('Error sending verification email', { error: error.message, to: email });
    throw error;
  }
}

module.exports = {
  sendVerificationEmail,
};

