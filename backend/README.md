# MyDailyDigest Backend API

Backend API REST para el servicio de newsletters MyDailyDigest.

## Stack Tecnológico

- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Base de Datos**: PostgreSQL 15+ con Prisma ORM
- **Autenticación**: JWT (jsonwebtoken)
- **Validación**: express-validator
- **Rate Limiting**: express-rate-limit
- **Logging**: winston

## Estructura del Proyecto

```
backend/
├── src/
│   ├── config/          # Configuración (DB, env)
│   ├── controllers/     # Lógica de negocio
│   ├── middleware/      # Middlewares de Express
│   ├── routes/          # Definición de rutas
│   ├── services/        # Servicios auxiliares
│   ├── utils/           # Utilidades
│   └── app.js           # Configuración de Express
├── prisma/
│   ├── schema.prisma    # Schema de Prisma
│   └── seed.js          # Script de seed
├── tests/               # Tests
├── server.js            # Entry point
└── package.json
```

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
# Editar .env con tus valores
```

3. Configurar base de datos:
```bash
# Generar cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Seedear datos iniciales
npm run prisma:seed
```

## Desarrollo

```bash
# Modo desarrollo con hot reload
npm run dev

# Ejecutar tests
npm test
```

## Endpoints Principales

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login
- `POST /api/auth/verify` - Verificación de email

### Usuario
- `GET /api/user/profile` - Perfil del usuario
- `GET /api/user/preferences` - Preferencias
- `PUT /api/user/preferences` - Actualizar preferencias

### Fuentes
- `GET /api/sources/catalog` - Catálogo de fuentes
- `GET /api/sources/user` - Fuentes del usuario
- `POST /api/sources` - Añadir fuente
- `DELETE /api/sources/:id` - Eliminar fuente
- `POST /api/sources/validate` - Validar URL RSS

### Tópicos
- `GET /api/topics` - Lista completa
- `GET /api/topics/user` - Tópicos del usuario
- `PUT /api/topics/user` - Actualizar tópicos

### Delivery
- `GET /api/delivery/config` - Configuración
- `PUT /api/delivery/config` - Actualizar configuración
- `POST /api/delivery/test` - Enviar email de prueba

### n8n (API Key protegido)
- `GET /api/n8n/users-due?hour=8` - Usuarios que deben recibir newsletter
- `GET /api/n8n/users/:userId/sources` - Fuentes del usuario
- `POST /api/n8n/log-delivery` - Registrar entrega

## Variables de Entorno

Ver `.env.example` para lista completa de variables requeridas.

## Deploy en Replit

1. Crear nuevo Repl de tipo Node.js
2. Configurar Secrets en Replit (icono de candado):
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `N8N_API_KEY`
   - `N8N_WEBHOOK_URL`
   - `SMTP_*` (para emails transaccionales)
3. Ejecutar migraciones y seed en producción

## Integración con n8n

El backend expone endpoints protegidos con API Key que n8n consume:
- `/api/n8n/users-due` - Retorna usuarios que deben recibir newsletter
- `/api/n8n/users/:userId/sources` - Retorna fuentes RSS del usuario
- `/api/n8n/log-delivery` - Registra entregas exitosas/fallidas

**Importante**: El formato de respuesta de `/api/n8n/users-due` usa `delivery_hour` (snake_case) para compatibilidad con n8n.

## Testing

```bash
# Ejecutar todos los tests
npm test

# Tests específicos
npm test -- n8n.test.js
```

## Licencia

ISC

