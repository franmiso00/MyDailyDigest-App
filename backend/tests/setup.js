// Setup para tests
// Configurar variables de entorno de prueba si es necesario

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/test';
process.env.N8N_API_KEY = 'test-n8n-api-key';
process.env.N8N_WEBHOOK_URL = 'http://localhost:5678/webhook';

