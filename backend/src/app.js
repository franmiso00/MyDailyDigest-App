const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const config = require('./config/env');

const app = express();

// Middleware
app.use(cors({
  origin: config.frontendUrl === '*' ? '*' : config.frontendUrl,
  credentials: true,
}));

// Webhook de Clerk necesita body raw, así que lo manejamos antes del JSON parser
app.use('/api/auth/webhooks/clerk', express.raw({ type: 'application/json' }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/user', require('./routes/user.routes'));
app.use('/api/sources', require('./routes/sources.routes'));
app.use('/api/topics', require('./routes/topics.routes'));
app.use('/api/delivery', require('./routes/delivery.routes'));
app.use('/api/n8n', require('./routes/n8n.routes'));

// Error handling (debe ser el último middleware)
app.use(errorHandler);

module.exports = app;

