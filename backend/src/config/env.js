require('dotenv').config();

const requiredEnvVars = [
  'JWT_SECRET',
  'DATABASE_URL',
  'N8N_API_KEY',
  'N8N_WEBHOOK_URL',
];

const optionalEnvVars = {
  PORT: 3000,
  NODE_ENV: 'development',
  JWT_EXPIRES_IN: '7d',
  FRONTEND_URL: '*',
  RATE_LIMIT_WINDOW_MS: 900000,
  RATE_LIMIT_MAX_REQUESTS: 100,
  RATE_LIMIT_AUTH_MAX: 5,
};

// Validar variables requeridas
const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0 && process.env.NODE_ENV !== 'test') {
  console.warn(
    `⚠️  Warning: Missing required environment variables: ${missingVars.join(', ')}`
  );
  console.warn('Some features may not work correctly.');
}

// Establecer valores por defecto para variables opcionales
Object.entries(optionalEnvVars).forEach(([key, defaultValue]) => {
  if (!process.env[key]) {
    process.env[key] = defaultValue;
  }
});

module.exports = {
  port: process.env.PORT,
  nodeEnv: process.env.NODE_ENV,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN,
  databaseUrl: process.env.DATABASE_URL,
  n8nApiKey: process.env.N8N_API_KEY,
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL,
  frontendUrl: process.env.FRONTEND_URL,
  smtp: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    fromEmail: process.env.FROM_EMAIL,
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10),
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX, 10),
  },
};

