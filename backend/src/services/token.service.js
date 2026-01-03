const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { generateVerificationToken } = require('../utils/helpers');

/**
 * Genera un token JWT para autenticación
 */
function generateAuthToken(userId) {
  return jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

/**
 * Verifica un token JWT
 */
function verifyAuthToken(token) {
  return jwt.verify(token, config.jwtSecret);
}

/**
 * Genera un token de verificación de email
 */
function generateVerificationTokenForEmail() {
  return generateVerificationToken();
}

module.exports = {
  generateAuthToken,
  verifyAuthToken,
  generateVerificationTokenForEmail,
};

