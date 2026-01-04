# Resumen del Esquema de Base de Datos - MyNewsletter

## 📋 Análisis Completo del Esquema

Este documento resume el esquema final de la base de datos después de la revisión y corrección de inconsistencias.

---

## ✅ Estado del Esquema

**Estado**: ✅ **CORRECTO Y COMPLETO**

El esquema actual es correcto y no requiere modificaciones adicionales. Se corrigió una inconsistencia menor en el código que intentaba usar campos inexistentes.

---

## 📊 Tablas del Esquema

### 1. **User** (Usuarios)

**Descripción**: Almacena información básica de los usuarios. La autenticación se maneja mediante Clerk, por lo que no se almacenan contraseñas.

**Campos**:
- `id` (String, UUID, PK): Identificador único del usuario
- `clerkId` (String, Unique): ID del usuario en Clerk (sistema de autenticación)
- `email` (String, Unique): Email del usuario
- `language` (String, Default: "es"): Código de idioma ISO 639-1 (es, en, fr, de, it, pt, ca, eu, gl)
- `createdAt` (DateTime): Fecha de creación
- `updatedAt` (DateTime): Fecha de última actualización

**Relaciones**:
- `preferences` (1:1): Una preferencia por usuario
- `sources` (N:M): Fuentes RSS del usuario (a través de UserSource)
- `topics` (N:M): Tópicos de interés del usuario (a través de UserTopic)
- `deliveryLogs` (1:N): Historial de envíos de newsletters

**Índices**:
- `clerkId` (unique)
- `email` (unique)

---

### 2. **Preferences** (Preferencias de Usuario)

**Descripción**: Almacena las preferencias de configuración del newsletter para cada usuario.

**Campos**:
- `id` (String, UUID, PK): Identificador único
- `userId` (String, Unique, FK): Referencia al usuario
- `frequency` (String, Default: "weekly"): Frecuencia de envío ("daily" | "weekly")
- `deliveryHour` (Int, Default: 8): Hora de envío (0-23, formato 24h)
- `deliveryDays` (Int[], Default: [1, 3]): Días de envío para frecuencia semanal (0=Dom, 1=Lun, ..., 6=Sab)
- `maxNews` (Int, Default: 10): Límite máximo de noticias por envío (1-50)
- `template` (String, Default: "minimalista"): Plantilla de email ("minimalista" | "magazine" | "resumen-ia")
- `createdAt` (DateTime): Fecha de creación
- `updatedAt` (DateTime): Fecha de última actualización

**Relaciones**:
- `user` (N:1): Usuario propietario de las preferencias

**Índices**:
- `userId` (unique)

**Validaciones**:
- `frequency`: Solo acepta "daily" o "weekly"
- `deliveryHour`: Debe estar entre 0 y 23
- `deliveryDays`: Array de números entre 0 y 6
- `maxNews`: Debe estar entre 1 y 50
- `template`: Solo acepta "minimalista", "magazine" o "resumen-ia"

---

### 3. **Source** (Fuentes RSS)

**Descripción**: Catálogo de fuentes RSS disponibles (predefinidas y personalizadas).

**Campos**:
- `id` (String, UUID, PK): Identificador único
- `name` (String): Nombre de la fuente
- `url` (String, Unique): URL del feed RSS
- `category` (String): Categoría de la fuente ("technology", "news", "business", "custom", etc.)
- `logo` (String?, Optional): URL del logo de la fuente
- `isPredefined` (Boolean, Default: true): Indica si es una fuente predefinida o personalizada
- `createdAt` (DateTime): Fecha de creación

**Relaciones**:
- `users` (N:M): Usuarios que siguen esta fuente (a través de UserSource)

**Índices**:
- `url` (unique)

**Notas**:
- Las fuentes predefinidas se crean mediante el seed
- Los usuarios pueden añadir fuentes personalizadas (isPredefined: false)
- Límite MVP: 3 fuentes por usuario

---

### 4. **UserSource** (Relación Usuario-Fuente)

**Descripción**: Tabla de relación muchos-a-muchos entre usuarios y fuentes RSS.

**Campos**:
- `userId` (String, FK): ID del usuario
- `sourceId` (String, FK): ID de la fuente
- `addedAt` (DateTime, Default: now()): Fecha en que el usuario añadió la fuente

**Relaciones**:
- `user` (N:1): Usuario
- `source` (N:1): Fuente RSS

**Índices**:
- Clave primaria compuesta: `[userId, sourceId]`
- `userId` (index)
- `sourceId` (index)

**Cascadas**:
- Eliminación en cascada cuando se elimina el usuario o la fuente

---

### 5. **Topic** (Tópicos de Interés)

**Descripción**: Catálogo de tópicos/categorías de noticias disponibles. Soporta estructura jerárquica.

**Campos**:
- `id` (String, UUID, PK): Identificador único
- `name` (String, Unique): Nombre del tópico
- `slug` (String, Unique): Slug único del tópico (usado en URLs y API)
- `category` (String): Categoría vertical ("technology", "business", "sports", etc.)
- `parent` (String?, Optional): ID del tópico padre (null = categoría principal)
- `createdAt` (DateTime): Fecha de creación

**Relaciones**:
- `users` (N:M): Usuarios interesados en este tópico (a través de UserTopic)

**Índices**:
- `name` (unique)
- `slug` (unique)
- `category` (index)
- `parent` (index)

**Notas**:
- La estructura jerárquica permite tópicos principales y subcategorías
- El campo `parent` permite crear jerarquías (ej: "Inteligencia Artificial" → "Machine Learning")

---

### 6. **UserTopic** (Relación Usuario-Tópico)

**Descripción**: Tabla de relación muchos-a-muchos entre usuarios y tópicos de interés.

**Campos**:
- `userId` (String, FK): ID del usuario
- `topicId` (String, FK): ID del tópico
- `addedAt` (DateTime, Default: now()): Fecha en que el usuario seleccionó el tópico

**Relaciones**:
- `user` (N:1): Usuario
- `topic` (N:1): Tópico

**Índices**:
- Clave primaria compuesta: `[userId, topicId]`
- `userId` (index)
- `topicId` (index)

**Cascadas**:
- Eliminación en cascada cuando se elimina el usuario o el tópico

---

### 7. **DeliveryLog** (Logs de Entrega)

**Descripción**: Historial de envíos de newsletters a los usuarios.

**Campos**:
- `id` (String, UUID, PK): Identificador único
- `userId` (String, FK): ID del usuario que recibió el newsletter
- `sentAt` (DateTime, Default: now()): Fecha y hora del envío
- `status` (String): Estado del envío ("success" | "failed")
- `itemsCount` (Int): Cantidad de noticias incluidas en el envío
- `error` (String?, Optional): Mensaje de error si el envío falló

**Relaciones**:
- `user` (N:1): Usuario que recibió el newsletter

**Índices**:
- `[userId, sentAt]` (compound index para consultas por usuario y fecha)
- `sentAt` (index para consultas por fecha)

**Cascadas**:
- Eliminación en cascada cuando se elimina el usuario

**Notas**:
- Se registra cada intento de envío (exitoso o fallido)
- Permite análisis de estadísticas y debugging

---

## 🔄 Relaciones del Esquema

```
User (1) ──── (1) Preferences
  │
  ├─── (N) UserSource (N) ──── Source
  │
  ├─── (N) UserTopic (N) ──── Topic
  │
  └─── (1) DeliveryLog (N)
```

---

## 📝 Notas Importantes

### Autenticación con Clerk
- **No se almacenan contraseñas**: La autenticación se maneja completamente mediante Clerk
- **Sincronización automática**: Los usuarios se crean/actualizan mediante webhooks de Clerk
- **Email verificado**: Si un usuario está en la BD, significa que fue creado por Clerk y su email está verificado

### Validaciones y Límites
- **Fuentes por usuario**: Máximo 3 fuentes (MVP)
- **Noticias por envío**: Entre 1 y 50 noticias
- **Hora de envío**: Formato 24h (0-23)
- **Días de envío**: Array de números 0-6 (0=Domingo, 6=Sábado)

### Datos Predefinidos
- **Fuentes**: Se crean mediante seed (32 fuentes validadas)
- **Tópicos**: Se crean mediante seed (estructura jerárquica completa)

---

## ✅ Correcciones Realizadas

1. **Eliminado filtro `emailVerified`**: El código intentaba filtrar por `emailVerified: true`, pero este campo no existe en el schema. Se eliminó el filtro ya que Clerk maneja la verificación de email.

2. **Corregido test de n8n**: El test intentaba crear usuarios con campos `password` y `emailVerified` que no existen. Se corrigió para usar los campos correctos del schema.

---

## 🚀 Próximos Pasos

El esquema está completo y listo para producción. No se requieren modificaciones adicionales.

**Comandos para aplicar el esquema**:
```bash
# Generar cliente de Prisma
npx prisma generate

# Aplicar migraciones
npx prisma migrate dev

# Ejecutar seed (opcional)
npx prisma db seed
```

---

**Fecha de revisión**: Enero 2026  
**Versión del esquema**: 1.0  
**Estado**: ✅ Validado y corregido

