require('dotenv').config();

const requiredEnvVars = [
  'CLERK_SECRET_KEY',
  'DATABASE_URL',
  'N8N_API_KEY',
  'N8N_WEBHOOK_URL',
  'N8N_TRANSACTIONAL_WEBHOOK_URL',
];

// Variables opcionales pero recomendadas
const recommendedEnvVars = ['CLERK_WEBHOOK_SECRET'];

const optionalEnvVars = {
  PORT: 3000,
  NODE_ENV: 'development',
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
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
  clerkWebhookSecret: process.env.CLERK_WEBHOOK_SECRET,
  databaseUrl: process.env.DATABASE_URL,
  n8nApiKey: process.env.N8N_API_KEY,
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL,
  n8nTransactionalWebhookUrl: process.env.N8N_TRANSACTIONAL_WEBHOOK_URL,
  frontendUrl: process.env.FRONTEND_URL,
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10),
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX, 10),
  },
};

