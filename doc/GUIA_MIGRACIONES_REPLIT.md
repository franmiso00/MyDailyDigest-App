# Guía: Configurar Base de Datos en Replit desde Cero

Esta guía te ayudará a configurar la base de datos PostgreSQL en Replit y aplicar todas las migraciones necesarias para que el backend pueda funcionar.

---

## 📋 Prerrequisitos

1. ✅ Proyecto backend en Replit
2. ✅ Base de datos PostgreSQL creada en Replit (puede estar vacía)
3. ✅ Variables de entorno configuradas (al menos `DATABASE_URL`)

---

## 🔧 Paso 1: Configurar la Base de Datos en Replit

### 1.1 Obtener la URL de Conexión

1. En Replit, ve a la pestaña **Secrets** (icono de candado 🔒 en la barra lateral)
2. Busca o crea la variable `DATABASE_URL`
3. Si no existe, crea una base de datos PostgreSQL:
   - Ve a **Tools** → **Database** 
   - Crea una nueva base de datos PostgreSQL
   - Copia la URL de conexión

**Formato típico de Replit:**
```
postgresql://user:password@host.replit.dev:5432/database_name
```

### 1.2 Verificar la Variable de Entorno

Asegúrate de que `DATABASE_URL` esté configurada en Secrets de Replit:
- Variable: `DATABASE_URL`
- Valor: La URL completa de PostgreSQL

---

## 🚀 Paso 2: Instalar Dependencias

En la terminal de Replit, ejecuta:

```bash
cd backend
pnpm install
```

Esto instalará todas las dependencias, incluyendo Prisma.

---

## 📦 Paso 3: Generar el Cliente de Prisma

Antes de crear migraciones, necesitas generar el cliente de Prisma:

```bash
cd backend
pnpm exec prisma generate
```

O usando el script de pnpm:

```bash
pnpm run prisma:generate
```

**Resultado esperado:**
```
✔ Generated Prisma Client (version X.X.X) to ./node_modules/.prisma/client in XXXms
```

---

## 🗄️ Paso 4: Crear la Primera Migración

Si la base de datos está vacía, crea la migración inicial:

```bash
cd backend
pnpm exec prisma migrate dev --name init
```

O usando el script de pnpm:

```bash
pnpm run prisma:migrate
```

**¿Qué hace este comando?**
- ✅ Crea la carpeta `prisma/migrations/` si no existe
- ✅ Genera los archivos SQL necesarios para crear todas las tablas
- ✅ Aplica las migraciones a la base de datos
- ✅ Genera automáticamente el cliente de Prisma

**Resultado esperado:**
```
✔ Prisma Migrate applied the following migration(s):
  migrations/
    YYYYMMDDHHMMSS_init/
      migration.sql
```

**⚠️ Si te pide un nombre para la migración**, usa: `init`

---

## 🌱 Paso 5: Ejecutar el Seed (Datos Iniciales)

El seed crea las fuentes RSS predefinidas y los tópicos iniciales:

```bash
cd backend
pnpm run prisma:seed
```

O directamente:

```bash
node prisma/seed.js
```

**Resultado esperado:**
```
🌱 Starting seed...
📰 Creating predefined sources...
✅ Created 32 sources
🏷️ Creating topics...
✅ Created XX topics
✨ Seed completed!
```

**⚠️ Nota:** El seed es idempotente (puedes ejecutarlo múltiples veces sin problemas).

---

## ✅ Paso 6: Verificar que Todo Funciona

### 6.1 Verificar las Tablas Creadas

Puedes usar Prisma Studio para verificar visualmente:

```bash
cd backend
pnpm exec prisma studio
```

Esto abrirá una interfaz web en `http://localhost:5555` donde podrás ver todas las tablas y datos.

**O verificar desde la terminal:**

```bash
cd backend
pnpm exec prisma db pull
```

Esto sincronizará el schema con la base de datos y te mostrará si hay diferencias.

### 6.2 Probar una Consulta Simple

Crea un archivo temporal de prueba:

```bash
cd backend
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.source.count().then(c => console.log('Fuentes:', c)).finally(() => prisma.$disconnect())"
```

Deberías ver: `Fuentes: 32` (o el número de fuentes que se crearon en el seed).

---

## 🔄 Paso 7: Iniciar el Backend

Una vez que las migraciones estén aplicadas, puedes iniciar el servidor:

```bash
cd backend
pnpm start
```

O en modo desarrollo:

```bash
pnpm run dev
```

**Verifica que el servidor inicie correctamente:**
```
🚀 Backend running on port 3000
📝 Environment: production
```

---

## 🐛 Solución de Problemas

### Error: "Environment variable not found: DATABASE_URL"

**Solución:**
1. Verifica que `DATABASE_URL` esté en Secrets de Replit
2. Reinicia el servidor después de añadir la variable
3. Verifica el formato de la URL (debe empezar con `postgresql://`)

### Error: "Can't reach database server"

**Solución:**
1. Verifica que la base de datos esté activa en Replit
2. Comprueba que la URL de conexión sea correcta
3. Verifica que no haya restricciones de firewall

### Error: "Migration failed"

**Solución:**
1. Si la base de datos tiene tablas antiguas, puedes resetearla:
   ```bash
   pnpm exec prisma migrate reset
   ```
   ⚠️ **CUIDADO:** Esto eliminará todos los datos.

2. O aplicar migraciones manualmente:
   ```bash
   pnpm exec prisma migrate deploy
   ```

### Error: "Seed failed"

**Solución:**
1. Verifica que las migraciones se hayan aplicado correctamente
2. Ejecuta el seed de nuevo (es idempotente)
3. Revisa los logs para ver qué datos fallaron

### Las tablas no se crean

**Solución:**
1. Verifica que `schema.prisma` esté correcto
2. Ejecuta `pnpm exec prisma generate` de nuevo
3. Intenta crear la migración de nuevo con un nombre diferente:
   ```bash
   pnpm exec prisma migrate dev --name init_v2
   ```

---

## 📝 Comandos de Referencia Rápida

```bash
# Generar cliente de Prisma
pnpm exec prisma generate
pnpm run prisma:generate

# Crear y aplicar migración
pnpm exec prisma migrate dev --name nombre_migracion
pnpm run prisma:migrate

# Aplicar migraciones existentes (producción)
pnpm exec prisma migrate deploy

# Ejecutar seed
pnpm run prisma:seed
node prisma/seed.js

# Abrir Prisma Studio (interfaz visual)
pnpm exec prisma studio

# Ver estado de migraciones
pnpm exec prisma migrate status

# Resetear base de datos (⚠️ elimina todos los datos)
pnpm exec prisma migrate reset
```

---

## 🎯 Checklist Final

Antes de considerar que todo está configurado, verifica:

- [ ] `DATABASE_URL` configurada en Secrets de Replit
- [ ] Dependencias instaladas (`pnpm install`)
- [ ] Cliente de Prisma generado (`pnpm exec prisma generate`)
- [ ] Migración inicial creada y aplicada (`pnpm exec prisma migrate dev`)
- [ ] Seed ejecutado correctamente (`pnpm run prisma:seed`)
- [ ] Backend inicia sin errores (`pnpm start`)
- [ ] Puedes hacer peticiones a la API sin errores de base de datos

---

## 📚 Estructura de Migraciones

Después de ejecutar las migraciones, deberías tener:

```
backend/
├── prisma/
│   ├── migrations/
│   │   └── YYYYMMDDHHMMSS_init/
│   │       └── migration.sql
│   ├── schema.prisma
│   └── seed.js
```

---

## 🔐 Variables de Entorno Necesarias

Asegúrate de tener estas variables en Secrets de Replit:

**Obligatorias:**
- `DATABASE_URL` - URL de PostgreSQL
- `CLERK_SECRET_KEY` - Clave secreta de Clerk
- `N8N_API_KEY` - API Key para n8n
- `N8N_WEBHOOK_URL` - URL del webhook de n8n
- `N8N_TRANSACTIONAL_WEBHOOK_URL` - URL del webhook transaccional

**Opcionales pero recomendadas:**
- `CLERK_WEBHOOK_SECRET` - Secret para validar webhooks de Clerk
- `PORT` - Puerto del servidor (default: 3000)
- `NODE_ENV` - Entorno (development/production)
- `FRONTEND_URL` - URL del frontend para CORS

---

## ✅ Verificación Final

Para verificar que todo funciona, prueba estos endpoints:

1. **Health check:**
   ```bash
   curl http://localhost:3000/health
   ```
   Debería retornar: `{"status":"OK",...}`

2. **Catálogo de fuentes:**
   ```bash
   curl http://localhost:3000/api/sources/catalog
   ```
   Debería retornar un array con las fuentes predefinidas.

3. **Lista de tópicos:**
   ```bash
   curl http://localhost:3000/api/topics
   ```
   Debería retornar un array con los tópicos disponibles.

---

**¡Listo!** 🎉 Tu base de datos está configurada y lista para usar.

Si encuentras algún problema, revisa la sección de "Solución de Problemas" o los logs del servidor.

