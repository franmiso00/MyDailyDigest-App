# Guía de Configuración para Desarrollo Local

Esta guía te ayudará a configurar el entorno de desarrollo local conectándose a la base de datos de Replit.

## Requisitos Previos

1. Node.js 18+ instalado
2. Acceso a tu proyecto en Replit con base de datos PostgreSQL
3. (Opcional) n8n configurado (local o cloud)

## Paso 1: Obtener URL de Base de Datos de Replit

### Opción A: Si ya tienes PostgreSQL en Replit

1. Ve a tu proyecto en Replit
2. Abre la pestaña **Secrets** (icono de candado en la barra lateral)
3. Busca la variable `DATABASE_URL`
4. Copia el valor completo

### Opción B: Si necesitas crear la conexión

1. En Replit, ve a **Tools** → **Database** (o busca "PostgreSQL" en la barra de búsqueda)
2. Crea una nueva base de datos PostgreSQL
3. Copia la URL de conexión que te proporciona
4. Guárdala en Secrets como `DATABASE_URL`

**Formato típico de Replit:**
```
postgresql://user:password@your-project.replit.dev:5432/database_name
```

## Paso 2: Configurar Backend

1. Copia el archivo de ejemplo:
   ```bash
   cd backend
   cp .env.local.example .env
   ```

2. Edita `.env` y configura:

   **Obligatorias:**
   - `DATABASE_URL` - La URL de PostgreSQL de Replit que obtuviste
   - `JWT_SECRET` - Genera una clave: `openssl rand -base64 32`
   - `FRONTEND_URL` - `http://localhost:5173` (puerto por defecto de Vite)

   **Para desarrollo (puedes usar valores de prueba):**
   - `N8N_API_KEY` - Puede ser cualquier string para desarrollo
   - `N8N_WEBHOOK_URL` - `http://localhost:5678/webhook` si n8n está local, o la URL de tu n8n cloud
   - `SMTP_*` - Para emails de verificación, usa Mailtrap (gratis) o desactiva temporalmente

3. Instala dependencias:
   ```bash
   npm install
   ```

4. Genera el cliente de Prisma:
   ```bash
   npm run prisma:generate
   ```

5. Ejecuta las migraciones (crea las tablas en la BD de Replit):
   ```bash
   npm run prisma:migrate
   ```

6. (Opcional) Seedear datos iniciales:
   ```bash
   npm run prisma:seed
   ```

7. Inicia el servidor:
   ```bash
   npm run dev
   ```

El backend debería estar corriendo en `http://localhost:3000`

## Paso 3: Configurar Frontend

1. Copia el archivo de ejemplo:
   ```bash
   cd frontend
   cp .env.local.example .env
   ```

2. Edita `.env`:
   - `VITE_API_URL` - Debe ser `http://localhost:3000/api` (donde corre tu backend local)

3. Instala dependencias:
   ```bash
   npm install
   ```

4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

El frontend debería estar corriendo en `http://localhost:5173`

## Paso 4: Verificar Conexión

1. **Backend Health Check:**
   ```bash
   curl http://localhost:3000/health
   ```
   Debería retornar: `{"status":"OK",...}`

2. **Frontend:**
   Abre `http://localhost:5173` en tu navegador

3. **Base de Datos:**
   Verifica que las tablas se crearon en Replit:
   - Ve a tu proyecto en Replit
   - Abre la consola de PostgreSQL
   - Ejecuta: `\dt` para ver las tablas

## Variables de Entorno Mínimas para Desarrollo

### Backend (`.env`)

```bash
# Mínimas requeridas
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://... # De Replit
JWT_SECRET=tu-clave-secreta
FRONTEND_URL=http://localhost:5173

# Opcionales para desarrollo
N8N_API_KEY=dev-key
N8N_WEBHOOK_URL=http://localhost:5678/webhook
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=tu-mailtrap-user
SMTP_PASSWORD=tu-mailtrap-password
FROM_EMAIL=test@example.com
```

### Frontend (`.env`)

```bash
VITE_API_URL=http://localhost:3000/api
VITE_ENV=development
```

## Solución de Problemas

### Error: "Can't reach database server"

- Verifica que la `DATABASE_URL` sea correcta
- Asegúrate de que la base de datos en Replit esté activa
- Verifica que no haya firewall bloqueando la conexión

### Error: "JWT_SECRET is required"

- Asegúrate de tener `JWT_SECRET` en tu `.env`
- Reinicia el servidor después de cambiar `.env`

### CORS Error en Frontend

- Verifica que `FRONTEND_URL` en backend sea `http://localhost:5173`
- Verifica que `VITE_API_URL` en frontend sea `http://localhost:3000/api`

### Error de Prisma: "Migration failed"

- Verifica que la base de datos esté vacía o que no haya conflictos
- Puedes resetear: `npx prisma migrate reset` (¡CUIDADO: borra datos!)

## Próximos Pasos

Una vez configurado:

1. ✅ Backend corriendo en `http://localhost:3000`
2. ✅ Frontend corriendo en `http://localhost:5173`
3. ✅ Base de datos conectada en Replit
4. ✅ Puedes registrar usuarios y probar la aplicación

## Notas Importantes

- **Nunca** subas tu archivo `.env` a git (ya está en `.gitignore`)
- Los archivos `.env.example` y `.env.local.example` son solo plantillas
- Para producción, usa valores seguros y reales
- La base de datos de Replit puede tener límites de conexiones simultáneas

