/**
 * Genera un token aleatorio para verificación de email
 */
function generateVerificationToken() {
  return require('crypto').randomBytes(32).toString('hex');
}

/**
 * Valida formato de email
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida formato de URL
 */
function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitiza string para prevenir inyecciones
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str.trim().replace(/[<>]/g, '');
}

module.exports = {
  generateVerificationToken,
  isValidEmail,
  isValidUrl,
  sanitizeString,
};

