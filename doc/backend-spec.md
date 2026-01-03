# Especificaciones Técnicas del Backend - MyDailyDigest

## 📋 Índice
1. [Arquitectura General](#arquitectura-general)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Modelo de Datos](#modelo-de-datos)
5. [API Endpoints](#api-endpoints)
6. [Autenticación y Seguridad](#autenticación-y-seguridad)
7. [Integración con n8n](#integración-con-n8n)
8. [Variables de Entorno](#variables-de-entorno)
9. [Deploy en Replit](#deploy-en-replit)
10. [Checklist de Implementación](#checklist-de-implementación)

---

## Arquitectura General

### Separación de Responsabilidades

**Frontend (Repositorio separado)**
- Interfaz de usuario React
- Interactúa con Backend vía API REST
- Deployado en: Replit / Vercel / Netlify

**Backend (Este repositorio)**
- API REST en Node.js/Express
- Gestión de usuarios y autenticación
- CRUD de preferencias (fuentes, tópicos, delivery)
- Base de datos PostgreSQL o Replit DB
- Deployado en: Replit

**n8n (Servicio separado)**
- Motor de automatización
- Procesamiento de RSS feeds
- Filtrado con IA
- Envío de emails
- Consume endpoints del Backend
- Deployado en: n8n.cloud o self-hosted

### Flujo de Datos

```
1. Usuario configura preferencias en Frontend
   → Frontend POST /api/user/preferences → Backend
   → Backend guarda en Database

2. n8n ejecuta workflow (cada hora)
   → n8n GET /api/n8n/users-due → Backend
   → Backend consulta Database → retorna usuarios
   → n8n procesa RSS, filtra, envía emails
   → n8n POST /api/n8n/log-delivery → Backend
   → Backend actualiza Database
```

---

## Stack Tecnológico

### Core
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Base de Datos**: PostgreSQL 15+ (o Replit DB para MVP)
- **ORM**: Prisma (PostgreSQL) / Replit DB SDK

### Librerías Principales
- **Autenticación**: jsonwebtoken, bcrypt
- **Validación**: express-validator, zod
- **Email**: nodemailer (para emails transaccionales, no newsletters)
- **CORS**: cors
- **Rate Limiting**: express-rate-limit
- **Logging**: winston
- **Environment**: dotenv

### Desarrollo
- **Testing**: Jest, Supertest
- **Linter**: ESLint
- **Hot Reload**: nodemon

---

## Estructura del Proyecto

```
mydailydigest-backend/
├── src/
│   ├── config/           # Configuración (DB, env, etc.)
│   │   ├── database.js
│   │   └── env.js
│   ├── middleware/       # Middlewares de Express
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── validation.js
│   │   └── rateLimiter.js
│   ├── models/           # Modelos de datos (Prisma o schemas)
│   │   ├── User.js
│   │   ├── Source.js
│   │   ├── Topic.js
│   │   └── DeliveryLog.js
│   ├── routes/           # Definición de rutas
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── sources.routes.js
│   │   ├── topics.routes.js
│   │   ├── delivery.routes.js
│   │   └── n8n.routes.js
│   ├── controllers/      # Lógica de negocio
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── sources.controller.js
│   │   ├── topics.controller.js
│   │   ├── delivery.controller.js
│   │   └── n8n.controller.js
│   ├── services/         # Servicios auxiliares
│   │   ├── email.service.js
│   │   ├── token.service.js
│   │   └── rss.service.js
│   ├── utils/            # Utilidades
│   │   ├── logger.js
│   │   └── helpers.js
│   └── app.js            # Configuración de Express
├── prisma/               # Prisma schema (si usas PostgreSQL)
│   └── schema.prisma
├── tests/                # Tests
├── .env.example
├── package.json
└── server.js             # Entry point
```

---

## Modelo de Datos

### Schema de Base de Datos (PostgreSQL con Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                String    @id @default(uuid())
  email             String    @unique
  password          String
  emailVerified     Boolean   @default(false)
  verificationToken String?
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  preferences       Preferences?
  sources           UserSource[]
  topics            UserTopic[]
  deliveryLogs      DeliveryLog[]
}

model Preferences {
  id            String   @id @default(uuid())
  userId        String   @unique
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  frequency     String   @default("weekly") // "daily" | "weekly"
  deliveryHour  Int      @default(8)        // 0-23
  deliveryDays  Int[]    @default([1, 3])   // Si weekly: [0=Dom, 1=Lun, ..., 6=Sab]
  maxNews       Int      @default(10)       // Límite de noticias por envío
  template      String   @default("minimalista") // "minimalista" | "magazine" | "resumen-ia"
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model Source {
  id          String   @id @default(uuid())
  name        String
  url         String   @unique
  category    String   // "technology", "news", "business", etc.
  logo        String?
  isPredefined Boolean @default(true)
  
  users       UserSource[]
  
  createdAt   DateTime @default(now())
}

model UserSource {
  userId    String
  sourceId  String
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  source    Source   @relation(fields: [sourceId], references: [id], onDelete: Cascade)
  
  addedAt   DateTime @default(now())
  
  @@id([userId, sourceId])
}

model Topic {
  id          String   @id @default(uuid())
  name        String   @unique
  slug        String   @unique
  category    String   // Vertical: "technology", "business", "sports"
  parent      String?  // Para jerarquía (null = categoría principal)
  
  users       UserTopic[]
  
  createdAt   DateTime @default(now())
}

model UserTopic {
  userId    String
  topicId   String
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  topic     Topic    @relation(fields: [topicId], references: [id], onDelete: Cascade)
  
  addedAt   DateTime @default(now())
  
  @@id([userId, topicId])
}

model DeliveryLog {
  id         String   @id @default(uuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  sentAt     DateTime @default(now())
  status     String   // "success" | "failed"
  itemsCount Int      // Cantidad de noticias enviadas
  error      String?  // Mensaje de error si falló
  
  @@index([userId, sentAt])
}
```

### Alternativa: Replit DB (para MVP rápido)

Si usas Replit DB en lugar de PostgreSQL:

```javascript
// src/config/database.js
const Database = require("@replit/database");
const db = new Database();

module.exports = {
  // Users
  async createUser(userData) {
    const id = `user_${Date.now()}`;
    await db.set(`user:${id}`, { id, ...userData });
    await db.set(`email:${userData.email}`, id); // Index por email
    return { id, ...userData };
  },
  
  async getUserByEmail(email) {
    const userId = await db.get(`email:${email}`);
    if (!userId) return null;
    return await db.get(`user:${userId}`);
  },
  
  async getUserById(id) {
    return await db.get(`user:${id}`);
  },
  
  // Preferences
  async savePreferences(userId, preferences) {
    await db.set(`preferences:${userId}`, preferences);
  },
  
  async getPreferences(userId) {
    return await db.get(`preferences:${userId}`);
  },
  
  // Sources
  async addUserSource(userId, source) {
    const sources = await db.get(`sources:${userId}`) || [];
    sources.push(source);
    await db.set(`sources:${userId}`, sources);
  },
  
  async getUserSources(userId) {
    return await db.get(`sources:${userId}`) || [];
  },
  
  // Topics
  async setUserTopics(userId, topics) {
    await db.set(`topics:${userId}`, topics);
  },
  
  async getUserTopics(userId) {
    return await db.get(`topics:${userId}`) || [];
  },
  
  // Delivery Logs
  async logDelivery(userId, log) {
    const logs = await db.get(`logs:${userId}`) || [];
    logs.push({ ...log, timestamp: new Date().toISOString() });
    await db.set(`logs:${userId}`, logs);
  }
};
```

---

## API Endpoints

### 1. Autenticación (`/api/auth`)

#### POST `/api/auth/register`
**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (201)**:
```json
{
  "message": "Usuario creado. Verifica tu email.",
  "userId": "user_123"
}
```

**Controller**:
```javascript
// src/controllers/auth.controller.js
const bcrypt = require('bcrypt');
const db = require('../config/database');
const emailService = require('../services/email.service');
const tokenService = require('../services/token.service');

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Verificar si el usuario ya existe
    const existingUser = await db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }
    
    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Crear token de verificación
    const verificationToken = tokenService.generateVerificationToken();
    
    // Crear usuario
    const user = await db.createUser({
      email,
      password: hashedPassword,
      emailVerified: false,
      verificationToken
    });
    
    // Enviar email de verificación
    await emailService.sendVerificationEmail(email, verificationToken);
    
    res.status(201).json({
      message: 'Usuario creado. Verifica tu email.',
      userId: user.id
    });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
};
```

#### POST `/api/auth/verify`
**Request**:
```json
{
  "token": "abc123def456"
}
```

**Response (200)**:
```json
{
  "message": "Email verificado correctamente"
}
```

#### POST `/api/auth/login`
**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_123",
    "email": "user@example.com"
  }
}
```

**Controller**:
```javascript
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Buscar usuario
    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    
    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    
    // Verificar que el email esté verificado
    if (!user.emailVerified) {
      return res.status(403).json({ error: 'Email no verificado' });
    }
    
    // Generar JWT
    const token = tokenService.generateAuthToken(user.id);
    
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};
```

---

### 2. Usuario (`/api/user`)

#### GET `/api/user/profile`
**Headers**: `Authorization: Bearer {token}`

**Response (200)**:
```json
{
  "id": "user_123",
  "email": "user@example.com",
  "createdAt": "2026-01-01T10:00:00Z"
}
```

#### GET `/api/user/preferences`
**Response (200)**:
```json
{
  "frequency": "daily",
  "deliveryHour": 8,
  "deliveryDays": [1, 3, 5],
  "maxNews": 10,
  "template": "minimalista"
}
```

#### PUT `/api/user/preferences`
**Request**:
```json
{
  "frequency": "weekly",
  "deliveryHour": 9,
  "deliveryDays": [1, 4],
  "maxNews": 15,
  "template": "magazine"
}
```

**Response (200)**:
```json
{
  "message": "Preferencias actualizadas",
  "preferences": { /* ... */ }
}
```

---

### 3. Fuentes (`/api/sources`)

#### GET `/api/sources/catalog`
**Response (200)**:
```json
{
  "sources": [
    {
      "id": "source_1",
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "category": "technology",
      "logo": "https://..."
    },
    {
      "id": "source_2",
      "name": "El País",
      "url": "https://feeds.elpais.com/...",
      "category": "news",
      "logo": "https://..."
    }
  ]
}
```

#### GET `/api/sources/user`
**Headers**: `Authorization: Bearer {token}`

**Response (200)**:
```json
{
  "sources": [
    {
      "id": "source_1",
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "category": "technology"
    }
  ]
}
```

#### POST `/api/sources`
**Request**:
```json
{
  "sourceId": "source_1"  // Fuente predefinida
}
```
O:
```json
{
  "url": "https://custom-blog.com/rss",  // Fuente personalizada
  "name": "Mi Blog Favorito"
}
```

**Response (201)**:
```json
{
  "message": "Fuente añadida",
  "source": { /* ... */ }
}
```

#### POST `/api/sources/validate`
**Request**:
```json
{
  "url": "https://example.com/rss"
}
```

**Response (200)**:
```json
{
  "valid": true,
  "preview": [
    {
      "title": "Article 1",
      "description": "...",
      "pubDate": "2026-01-01T10:00:00Z"
    }
  ],
  "totalItems": 25
}
```

**Controller**:
```javascript
// src/controllers/sources.controller.js
const rssService = require('../services/rss.service');

exports.validateRSS = async (req, res) => {
  try {
    const { url } = req.body;
    
    // Llamar a n8n webhook para validación
    const validation = await rssService.validateRSSUrl(url);
    
    res.json(validation);
  } catch (error) {
    res.status(400).json({
      valid: false,
      message: 'URL RSS inválida o no accesible'
    });
  }
};
```

#### DELETE `/api/sources/:sourceId`
**Response (200)**:
```json
{
  "message": "Fuente eliminada"
}
```

---

### 4. Tópicos (`/api/topics`)

#### GET `/api/topics`
**Response (200)**:
```json
{
  "topics": [
    {
      "id": "topic_1",
      "name": "Inteligencia Artificial",
      "slug": "ai",
      "category": "technology",
      "parent": null
    },
    {
      "id": "topic_2",
      "name": "Machine Learning",
      "slug": "machine-learning",
      "category": "technology",
      "parent": "topic_1"
    }
  ]
}
```

#### GET `/api/topics/user`
**Response (200)**:
```json
{
  "topics": ["ai", "startups", "web-dev"]
}
```

#### PUT `/api/topics/user`
**Request**:
```json
{
  "topics": ["ai", "startups", "blockchain", "marketing"]
}
```

**Response (200)**:
```json
{
  "message": "Tópicos actualizados",
  "topics": ["ai", "startups", "blockchain", "marketing"]
}
```

---

### 5. Delivery (`/api/delivery`)

#### GET `/api/delivery/config`
**Response (200)**:
```json
{
  "frequency": "daily",
  "deliveryHour": 8,
  "deliveryDays": [1, 3, 5],
  "maxNews": 10,
  "template": "minimalista"
}
```

#### PUT `/api/delivery/config`
**Request**:
```json
{
  "frequency": "weekly",
  "deliveryHour": 9,
  "deliveryDays": [2, 5],
  "maxNews": 12,
  "template": "resumen-ia"
}
```

**Response (200)**:
```json
{
  "message": "Configuración actualizada",
  "config": { /* ... */ }
}
```

#### POST `/api/delivery/test`
Envía un email de prueba al usuario

**Response (200)**:
```json
{
  "message": "Email de prueba enviado"
}
```

**Controller**:
```javascript
exports.sendTestEmail = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Llamar a webhook de n8n para test email
    const response = await fetch(`${process.env.N8N_WEBHOOK_URL}/test-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    
    res.json({ message: 'Email de prueba enviado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al enviar email de prueba' });
  }
};
```

---

### 6. n8n Endpoints (`/api/n8n`) - **Protegidos con API Key**

Estos endpoints son consumidos **solo por n8n**, no por el frontend.

#### GET `/api/n8n/users-due`
**Headers**: `Authorization: Bearer {N8N_API_KEY}`

**Query Params**: `?hour=8` (hora actual en UTC)

**Response (200)**:
```json
[
  {
    "userId": "user_123",
    "email": "user@example.com",
    "frequency": "daily",
    "deliveryHour": 8,
    "maxNews": 10,
    "template": "minimalista",
    "topics": ["ai", "startups"],
    "sources": []
  }
]
```

**Controller**:
```javascript
// src/controllers/n8n.controller.js
exports.getUsersDue = async (req, res) => {
  try {
    const hour = parseInt(req.query.hour) || new Date().getUTCHours();
    const currentDay = new Date().getUTCDay(); // 0=Dom, 1=Lun, ..., 6=Sab
    
    // Obtener todos los usuarios (en producción, filtrar en la query)
    const allUsers = await db.getAllUsers();
    
    const usersDue = [];
    
    for (const user of allUsers) {
      const prefs = await db.getPreferences(user.id);
      
      if (!prefs) continue;
      
      // Verificar si debe recibir email en esta hora
      let shouldSend = false;
      
      if (prefs.frequency === 'daily') {
        shouldSend = prefs.deliveryHour === hour;
      } else if (prefs.frequency === 'weekly') {
        shouldSend = prefs.deliveryHour === hour && 
                     prefs.deliveryDays.includes(currentDay);
      }
      
      if (shouldSend) {
        const sources = await db.getUserSources(user.id);
        const topics = await db.getUserTopics(user.id);
        
        usersDue.push({
          userId: user.id,
          email: user.email,
          frequency: prefs.frequency,
          deliveryHour: prefs.deliveryHour,
          maxNews: prefs.maxNews,
          template: prefs.template,
          topics: topics,
          sources: sources
        });
      }
    }
    
    res.json(usersDue);
  } catch (error) {
    console.error('Error getting users due:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
};
```

#### GET `/api/n8n/users/:userId/sources`
**Response (200)**:
```json
{
  "sources": [
    {
      "id": "source_1",
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "category": "technology"
    }
  ]
}
```

#### POST `/api/n8n/log-delivery`
**Request**:
```json
{
  "userId": "user_123",
  "sentAt": "2026-01-03T08:00:00Z",
  "status": "success",
  "itemsCount": 8
}
```

**Response (201)**:
```json
{
  "message": "Delivery registrado"
}
```

---

## Autenticación y Seguridad

### JWT Authentication Middleware

```javascript
// src/middleware/auth.js
const jwt = require('jsonwebtoken');

module.exports = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No autenticado' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.userId };
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
};
```

### n8n API Key Authentication

```javascript
// src/middleware/n8nAuth.js
module.exports = (req, res, next) => {
  const apiKey = req.header('Authorization')?.replace('Bearer ', '');
  
  if (apiKey !== process.env.N8N_API_KEY) {
    return res.status(403).json({ error: 'No autorizado' });
  }
  
  next();
};
```

### Rate Limiting

```javascript
// src/middleware/rateLimiter.js
const rateLimit = require('express-rate-limit');

exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos
  message: 'Demasiados intentos, intenta de nuevo en 15 minutos'
});

exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100 // 100 requests por 15 min
});
```

---

## Integración con n8n

### Configuración en el Backend

```javascript
// .env
N8N_API_KEY=your-secret-api-key-here
N8N_WEBHOOK_URL=https://your-n8n-instance.app/webhook
```

### Endpoints que n8n consume

1. **GET `/api/n8n/users-due`** - Lista de usuarios que deben recibir newsletter
2. **GET `/api/n8n/users/:userId/sources`** - Fuentes RSS del usuario
3. **POST `/api/n8n/log-delivery`** - Registrar envío exitoso/fallido

### Service para llamar a n8n desde Backend

```javascript
// src/services/rss.service.js
const fetch = require('node-fetch');

exports.validateRSSUrl = async (url) => {
  const response = await fetch(`${process.env.N8N_WEBHOOK_URL}/validate-rss`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.N8N_API_KEY}`
    },
    body: JSON.stringify({ url })
  });
  
  return await response.json();
};
```

---

## Variables de Entorno

```bash
# .env
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@host:5432/mydailydigest
# O para Replit DB (no necesitas DATABASE_URL)

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this

# n8n Integration
N8N_API_KEY=your-n8n-api-key
N8N_WEBHOOK_URL=https://your-n8n-instance.app/webhook

# Email (para emails transaccionales, NO newsletters)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=your-sendgrid-api-key
FROM_EMAIL=noreply@mydailydigest.com

# Frontend URL (para CORS)
FRONTEND_URL=https://mydailydigest.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

---

## Deploy en Replit

### 1. Crear nuevo Repl

```bash
# Tipo: Node.js
# Nombre: mydailydigest-backend
```

### 2. Configurar Secrets

En Replit Secrets (icono de candado), añadir:
- `DATABASE_URL` (si usas PostgreSQL externo)
- `JWT_SECRET`
- `N8N_API_KEY`
- `N8N_WEBHOOK_URL`
- Etc.

### 3. Archivo de configuración Replit

```toml
# .replit
run = "npm start"
entrypoint = "server.js"

[nix]
channel = "stable-21_11"

[env]
NODE_ENV = "production"

[packager]
language = "nodejs"

[packager.features]
packageSearch = true
guessImports = true
```

### 4. package.json para Replit

```json
{
  "name": "mydailydigest-backend",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "jsonwebtoken": "^9.0.0",
    "bcrypt": "^5.1.0",
    "express-validator": "^7.0.1",
    "express-rate-limit": "^6.7.0",
    "@replit/database": "^2.0.5",
    "node-fetch": "^2.6.7",
    "nodemailer": "^6.9.1"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

### 5. Archivo principal

```javascript
// server.js
require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Backend running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
});
```

```javascript
// src/app.js
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const sourcesRoutes = require('./routes/sources.routes');
const topicsRoutes = require('./routes/topics.routes');
const deliveryRoutes = require('./routes/delivery.routes');
const n8nRoutes = require('./routes/n8n.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || '*'
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/sources', sourcesRoutes);
app.use('/api/topics', topicsRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/n8n', n8nRoutes);

// Error handling
app.use(errorHandler);

module.exports = app;
```

---

## Checklist de Implementación

### Setup Inicial
- [ ] Crear repositorio en GitHub
- [ ] Inicializar proyecto Node.js
- [ ] Instalar dependencias
- [ ] Configurar ESLint y Prettier
- [ ] Crear estructura de carpetas

### Base de Datos
- [ ] Decidir: PostgreSQL o Replit DB
- [ ] Si PostgreSQL: Configurar Prisma schema
- [ ] Si Replit DB: Implementar helpers de DB
- [ ] Seedear catálogo de fuentes predefinidas
- [ ] Seedear árbol de tópicos

### Autenticación
- [ ] Implementar registro de usuario
- [ ] Implementar verificación de email
- [ ] Implementar login con JWT
- [ ] Crear middleware de autenticación
- [ ] Implementar rate limiting en auth

### Endpoints de Usuario
- [ ] GET /user/profile
- [ ] GET /user/preferences
- [ ] PUT /user/preferences

### Endpoints de Fuentes
- [ ] GET /sources/catalog
- [ ] GET /sources/user
- [ ] POST /sources (añadir fuente)
- [ ] DELETE /sources/:id
- [ ] POST /sources/validate (integración con n8n)

### Endpoints de Tópicos
- [ ] GET /topics (catálogo completo)
- [ ] GET /topics/user
- [ ] PUT /topics/user

### Endpoints de Delivery
- [ ] GET /delivery/config
- [ ] PUT /delivery/config
- [ ] POST /delivery/test (integración con n8n)

### Endpoints para n8n
- [ ] GET /n8n/users-due
- [ ] GET /n8n/users/:id/sources
- [ ] POST /n8n/log-delivery
- [ ] Implementar autenticación con API Key

### Testing y Deploy
- [ ] Tests unitarios de controladores
- [ ] Tests de integración de API
- [ ] Deploy a Replit
- [ ] Configurar variables de entorno
- [ ] Testear integración con n8n
- [ ] Configurar dominio personalizado

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Proyecto**: MyDailyDigest - Backend API