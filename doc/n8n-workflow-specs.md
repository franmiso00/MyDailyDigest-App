# Flujo n8n - MyDailyDigest

## 📋 Índice
1. [Arquitectura General](#arquitectura-general)
2. [Flujo Principal: Newsletter Delivery](#flujo-principal-newsletter-delivery)
3. [Flujo Auxiliar: RSS Validation](#flujo-auxiliar-rss-validation)
4. [Configuración de Nodos](#configuración-de-nodos)
5. [Funciones Personalizadas](#funciones-personalizadas)
6. [Templates HTML](#templates-html)
7. [Variables de Entorno](#variables-de-entorno)
8. [Testing y Debugging](#testing-y-debugging)

---

## Arquitectura General

### Flujos Necesarios

**1. Newsletter Delivery (Principal)**
- Trigger: Cron Schedule (cada hora)
- Obtiene usuarios que deben recibir newsletter
- Procesa RSS feeds
- Filtra por tópicos con IA
- Genera resúmenes
- Construye HTML
- Envía emails

**2. RSS Validation (Auxiliar)**
- Trigger: Webhook (llamado desde frontend)
- Valida URL RSS
- Retorna preview de contenido
- Guarda fuente válida en DB

**3. Test Email (Auxiliar)**
- Trigger: Webhook (desde settings)
- Envía email de prueba
- Sin procesamiento de RSS

---

## Flujo Principal: Newsletter Delivery

### Diagrama del Flujo

```
[Cron Schedule] 
    ↓
[Get Users Due] ─→ [Si no hay usuarios] → [Stop Workflow]
    ↓
[For Each User]
    ↓
[Get User Sources] 
    ↓
[For Each Source]
    ↓
[Fetch RSS Feed]
    ↓
[Parse RSS]
    ↓
[Merge All Items] ←─ (Loop de fuentes)
    ↓
[Filter by Date] (últimas 24h o 7 días)
    ↓
[AI Topic Filter] (usando OpenAI)
    ↓
[Apply News Limit] (top N según preferencias)
    ↓
[Generate Summaries] (opcional, con IA)
    ↓
[Build HTML Email]
    ↓
[Send Email] (SendGrid/Postmark)
    ↓
[Log Success] → [Update Last Sent]
    ↓
[Continue] ←─ (Loop de usuarios)
```

---

## Configuración de Nodos

### 1. Cron Schedule Node

**Configuración**:
```json
{
  "mode": "everyHour",
  "hour": "*",
  "minute": "0",
  "timezone": "UTC"
}
```

**Alternativa para testing**:
```json
{
  "mode": "everyMinute",
  "minute": "*/5"  // Cada 5 minutos
}
```

---

### 2. Get Users Due (HTTP Request o Database)

**Si usas Replit DB vía API**:
```json
{
  "method": "GET",
  "url": "={{$env.BACKEND_URL}}/api/n8n/users-due",
  "authentication": "genericCredentialType",
  "headers": {
    "Authorization": "Bearer {{$env.N8N_API_KEY}}"
  },
  "options": {
    "timeout": 10000
  }
}
```

**Respuesta esperada**:
```json
[
  {
    "userId": "user_123",
    "email": "user@example.com",
    "frequency": "daily",
    "delivery_hour": 8,
    "max_news": 10,
    "template": "minimalista",
    "topics": ["ai", "startups", "web-dev"],
    "sources": ["source_1", "source_2"]
  }
]
```

---

### 3. IF Node - Check Users Exist

**Configuración**:
```json
{
  "conditions": {
    "number": [
      {
        "value1": "={{$json.length}}",
        "operation": "larger",
        "value2": 0
      }
    ]
  }
}
```

Si `false` → **Stop Workflow**

---

### 4. Split In Batches (For Each User)

**Configuración**:
```json
{
  "batchSize": 1,
  "options": {}
}
```

Esto procesa un usuario a la vez.

---

### 5. Get User Sources (HTTP Request)

**Configuración**:
```json
{
  "method": "GET",
  "url": "={{$env.BACKEND_URL}}/api/n8n/users/{{$json.userId}}/sources",
  "authentication": "genericCredentialType",
  "headers": {
    "Authorization": "Bearer {{$env.N8N_API_KEY}}"
  }
}
```

**Respuesta esperada**:
```json
{
  "sources": [
    {
      "id": "source_1",
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "category": "technology"
    },
    {
      "id": "source_2",
      "name": "El País",
      "url": "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada",
      "category": "news"
    }
  ]
}
```

---

### 6. Split In Batches (For Each Source)

Igual que el anterior, batch size = 1

---

### 7. RSS Feed Read Node

**Configuración**:
```json
{
  "url": "={{$json.url}}"
}
```

**Salida del nodo**:
Cada item del RSS con campos:
- `title`
- `link`
- `description`
- `pubDate`
- `creator`
- `content`
- `categories`

---

### 8. Function Node - Parse and Enrich RSS

**Código**:
```javascript
// Parse RSS items y añade metadata
const items = $input.all();
const sourceInfo = $('Get User Sources').first().json.sources.find(s => s.id === $json.id);

return items.map(item => ({
  json: {
    title: item.json.title,
    link: item.json.link,
    description: item.json.description || item.json.content?.substring(0, 300) + '...',
    fullContent: item.json.content || item.json.description,
    pubDate: item.json.pubDate,
    author: item.json.creator || sourceInfo.name,
    sourceName: sourceInfo.name,
    sourceCategory: sourceInfo.category,
    categories: item.json.categories || []
  }
}));
```

---

### 9. Merge Node - Combine All Sources

**Configuración**:
```json
{
  "mode": "append",
  "join": "keepEverything"
}
```

Esto combina todos los items de todas las fuentes en un solo array.

---

### 10. Function Node - Filter by Date

**Código**:
```javascript
// Filtra artículos según frecuencia del usuario
const items = $input.all();
const user = $('Get Users Due').first().json;
const now = new Date();
const cutoffHours = user.frequency === 'daily' ? 24 : 168; // 24h o 7 días

return items.filter(item => {
  const pubDate = new Date(item.json.pubDate);
  const hoursDiff = (now - pubDate) / (1000 * 60 * 60);
  return hoursDiff <= cutoffHours;
}).map(item => ({ json: item.json }));
```

---

### 11. Function Node - Prepare for AI Filtering

**Código**:
```javascript
// Prepara los datos para enviar a OpenAI
const items = $input.all();
const user = $('Get Users Due').first().json;

// Crear un resumen de cada artículo para IA
const articlesForAI = items.map((item, index) => ({
  id: index,
  title: item.json.title,
  description: item.json.description,
  categories: item.json.categories.join(', ')
}));

return [{
  json: {
    articles: articlesForAI,
    userTopics: user.topics,
    originalItems: items.map(i => i.json)
  }
}];
```

---

### 12. OpenAI Node - Filter by Topics

**Configuración**:
```json
{
  "resource": "chat",
  "operation": "message",
  "model": "gpt-4o-mini",
  "messages": {
    "values": [
      {
        "role": "system",
        "content": "Eres un asistente que filtra noticias según los intereses del usuario. Devuelve SOLO un array JSON con los IDs de los artículos relevantes."
      },
      {
        "role": "user",
        "content": "={{`Tópicos de interés del usuario: ${$json.userTopics.join(', ')}\n\nArtículos disponibles:\n${JSON.stringify($json.articles, null, 2)}\n\nDevuelve un array JSON con los IDs de los artículos que coincidan con estos tópicos. Formato: [0, 2, 5, ...]`}}"
      }
    ]
  },
  "options": {
    "temperature": 0.3,
    "maxTokens": 500
  }
}
```

---

### 13. Function Node - Apply AI Filter Results

**Código**:
```javascript
// Aplica los resultados del filtro de IA
const aiResponse = $json.choices[0].message.content;
const relevantIds = JSON.parse(aiResponse.match(/\[[\d,\s]+\]/)[0]);
const originalItems = $('Prepare for AI Filtering').first().json.originalItems;

return relevantIds.map(id => ({
  json: originalItems[id]
}));
```

---

### 14. Function Node - Apply News Limit

**Código**:
```javascript
// Limita cantidad de noticias según preferencias
const items = $input.all();
const user = $('Get Users Due').first().json;

// Ordenar por fecha (más recientes primero)
const sorted = items.sort((a, b) => 
  new Date(b.json.pubDate) - new Date(a.json.pubDate)
);

// Tomar solo las primeras N noticias
return sorted.slice(0, user.max_news).map(item => ({ json: item.json }));
```

---

### 15. OpenAI Node - Generate Summaries (Opcional)

**Configuración** (solo si `user.template === 'resumen-ia'`):
```json
{
  "resource": "chat",
  "operation": "message",
  "model": "gpt-4o-mini",
  "messages": {
    "values": [
      {
        "role": "system",
        "content": "Eres un asistente que genera resúmenes concisos de noticias en español. Máximo 2-3 oraciones."
      },
      {
        "role": "user",
        "content": "={{`Resume este artículo:\n\nTítulo: ${$json.title}\n\nContenido: ${$json.fullContent}`}}"
      }
    ]
  },
  "options": {
    "temperature": 0.5,
    "maxTokens": 150
  }
}
```

**Function Node después**:
```javascript
// Añade el resumen generado
return [{
  json: {
    ...$input.first().json,
    aiSummary: $json.choices[0].message.content
  }
}];
```

---

### 16. Function Node - Build HTML Email

**Código**:
```javascript
// Construye el HTML del email según la plantilla
const items = $input.all();
const user = $('Get Users Due').first().json;

// Importar función de template
function getTemplate(templateName, data) {
  switch(templateName) {
    case 'minimalista':
      return buildMinimalistTemplate(data);
    case 'magazine':
      return buildMagazineTemplate(data);
    case 'resumen-ia':
      return buildAISummaryTemplate(data);
    default:
      return buildMinimalistTemplate(data);
  }
}

// Template Minimalista
function buildMinimalistTemplate(data) {
  const newsItems = data.items.map(item => `
    <div style="margin-bottom: 32px; padding-bottom: 32px; border-bottom: 1px solid #E9ECEF;">
      <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 600; color: #212529;">
        <a href="${item.link}" style="color: #2C5AA0; text-decoration: none;">${item.title}</a>
      </h2>
      <p style="margin: 0 0 8px 0; font-size: 14px; color: #6C757D;">
        ${item.sourceName} · ${new Date(item.pubDate).toLocaleDateString('es-ES')}
      </p>
      <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #212529;">
        ${item.description}
      </p>
      <a href="${item.link}" style="display: inline-block; margin-top: 12px; color: #2C5AA0; text-decoration: none; font-weight: 600;">
        Leer más →
      </a>
    </div>
  `).join('');

  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Tu Daily Digest</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background-color: #F8F9FA;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #FFFFFF;">
        <!-- Header -->
        <div style="padding: 32px 24px; background-color: #2C5AA0;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #FFFFFF;">
            MyDailyDigest
          </h1>
          <p style="margin: 8px 0 0 0; font-size: 14px; color: rgba(255, 255, 255, 0.9);">
            ${new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        <!-- Content -->
        <div style="padding: 32px 24px;">
          <p style="margin: 0 0 24px 0; font-size: 16px; color: #6C757D;">
            Hola, aquí están tus ${data.items.length} noticias seleccionadas de hoy:
          </p>
          
          ${newsItems}
        </div>
        
        <!-- Footer -->
        <div style="padding: 24px; background-color: #F8F9FA; border-top: 1px solid #E9ECEF;">
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #6C757D; text-align: center;">
            Configurado para: ${data.userTopics.join(', ')}
          </p>
          <p style="margin: 0; font-size: 12px; color: #6C757D; text-align: center;">
            <a href="${data.settingsUrl}" style="color: #2C5AA0; text-decoration: none;">Modificar preferencias</a> · 
            <a href="${data.unsubscribeUrl}" style="color: #6C757D; text-decoration: none;">Cancelar suscripción</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Template Magazine (similar pero con imágenes si están disponibles)
function buildMagazineTemplate(data) {
  // Similar a minimalista pero con layout de 2 columnas y más visual
  // ... código similar
}

// Template Resumen IA
function buildAISummaryTemplate(data) {
  const newsItems = data.items.map(item => `
    <div style="margin-bottom: 32px; padding: 20px; background-color: #F8F9FA; border-radius: 8px;">
      <h2 style="margin: 0 0 8px 0; font-size: 18px; font-weight: 600; color: #212529;">
        ${item.title}
      </h2>
      <p style="margin: 0 0 12px 0; font-size: 14px; color: #6C757D;">
        ${item.sourceName} · ${new Date(item.pubDate).toLocaleDateString('es-ES')}
      </p>
      <div style="padding: 12px; background-color: #FFFFFF; border-left: 3px solid #2C5AA0; border-radius: 4px;">
        <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #212529; font-style: italic;">
          ${item.aiSummary || item.description}
        </p>
      </div>
      <a href="${item.link}" style="display: inline-block; margin-top: 12px; color: #2C5AA0; text-decoration: none; font-weight: 600;">
        Leer artículo completo →
      </a>
    </div>
  `).join('');
  
  // Similar estructura a minimalista
  return `...`; // HTML completo
}

// Construir y retornar
const html = getTemplate(user.template, {
  items: items.map(i => i.json),
  userTopics: user.topics,
  settingsUrl: `${process.env.FRONTEND_URL}/settings`,
  unsubscribeUrl: `${process.env.FRONTEND_URL}/unsubscribe?token=${user.userId}`
});

return [{
  json: {
    to: user.email,
    subject: `Tu Daily Digest - ${new Date().toLocaleDateString('es-ES', { month: 'long', day: 'numeric' })}`,
    html: html,
    userId: user.userId
  }
}];
```

---

### 17. Send Email Node (SendGrid)

**Configuración**:
```json
{
  "resource": "mail",
  "operation": "send",
  "fromEmail": "noreply@mydailydigest.com",
  "fromName": "MyDailyDigest",
  "toEmail": "={{$json.to}}",
  "subject": "={{$json.subject}}",
  "emailType": "html",
  "html": "={{$json.html}}"
}
```

**Alternativa con Postmark**:
```json
{
  "from": "noreply@mydailydigest.com",
  "to": "={{$json.to}}",
  "subject": "={{$json.subject}}",
  "htmlBody": "={{$json.html}}",
  "trackOpens": true
}
```

---

### 18. HTTP Request - Log Success

**Configuración**:
```json
{
  "method": "POST",
  "url": "={{$env.BACKEND_URL}}/api/n8n/log-delivery",
  "authentication": "genericCredentialType",
  "headers": {
    "Authorization": "Bearer {{$env.N8N_API_KEY}}",
    "Content-Type": "application/json"
  },
  "body": {
    "userId": "={{$json.userId}}",
    "sentAt": "={{new Date().toISOString()}}",
    "status": "success",
    "itemsCount": "={{$input.all().length}}"
  }
}
```

---

## Flujo Auxiliar: RSS Validation

### Diagrama del Flujo

```
[Webhook Trigger]
    ↓
[Extract URL from Body]
    ↓
[Fetch RSS Feed]
    ↓
[Validate RSS Format] ─→ [Si inválido] → [Return Error]
    ↓
[Get First 3 Items]
    ↓
[Format Response]
    ↓
[Return Preview]
```

### Nodos Detallados

**1. Webhook Node**
```json
{
  "httpMethod": "POST",
  "path": "validate-rss",
  "responseMode": "lastNode",
  "authentication": "headerAuth"
}
```

**2. Function Node - Extract URL**
```javascript
return [{
  json: {
    url: $json.body.url
  }
}];
```

**3. RSS Feed Read Node**
```json
{
  "url": "={{$json.url}}"
}
```

**4. IF Node - Validate RSS**
```json
{
  "conditions": {
    "number": [
      {
        "value1": "={{$input.all().length}}",
        "operation": "larger",
        "value2": 0
      }
    ]
  }
}
```

**5. Function Node - Return Error** (si falla)
```javascript
return [{
  json: {
    valid: false,
    message: "La URL no contiene un RSS válido o no es accesible"
  }
}];
```

**6. Function Node - Format Success Response**
```javascript
const items = $input.all().slice(0, 3);

return [{
  json: {
    valid: true,
    preview: items.map(item => ({
      title: item.json.title,
      description: item.json.description,
      pubDate: item.json.pubDate
    })),
    totalItems: $input.all().length
  }
}];
```

---

## Flujo Auxiliar: Test Email

### Diagrama del Flujo

```
[Webhook Trigger]
    ↓
[Get User Preferences]
    ↓
[Build Sample HTML]
    ↓
[Send Test Email]
    ↓
[Return Success]
```

### Configuración

Similar al flujo principal pero con datos de muestra hardcodeados en lugar de procesar RSS real.

---

## Variables de Entorno

Configurar en n8n Settings > Environment Variables:

```bash
# Backend API
BACKEND_URL=https://your-replit-app.repl.co
N8N_API_KEY=your-secret-api-key-here

# Frontend
FRONTEND_URL=https://mydailydigest.com

# OpenAI
OPENAI_API_KEY=sk-...

# SendGrid
SENDGRID_API_KEY=SG....

# O Postmark
POSTMARK_API_KEY=...
```

---

## Testing y Debugging

### 1. Testing Manual

**Workflow de Test**:
1. Crear un workflow duplicado con nombre `[TEST] Newsletter Delivery`
2. Cambiar Cron trigger por Manual trigger
3. Añadir Function Node al inicio que retorne un usuario de prueba:

```javascript
return [{
  json: {
    userId: "test_user",
    email: "tu-email@example.com",
    frequency: "daily",
    delivery_hour: 8,
    max_news: 5,
    template: "minimalista",
    topics: ["ai", "startups"],
    sources: []
  }
}];
```

4. Ejecutar manualmente

### 2. Debugging

**Añadir Function Nodes de Debug**:
```javascript
// Inspeccionar datos en cualquier punto
console.log("=== DEBUG ===");
console.log(JSON.stringify($input.all(), null, 2));
return $input.all();
```

**Ver logs en n8n**:
- Ir a Executions
- Ver execution details
- Revisar output de cada nodo

### 3. Error Handling

**Añadir Error Trigger** al workflow:
- Click en settings del workflow
- Activar "Error Workflow"
- Crear workflow de manejo de errores que:
  - Log el error en la base de datos
  - Envíe notificación a admin
  - Incremente contador de reintentos

---

## Optimizaciones para Producción

### 1. Rate Limiting

Si tienes muchos usuarios, procesar en batches:

```javascript
// En lugar de Split in Batches con size=1
{
  "batchSize": 10,  // Procesar 10 usuarios a la vez
  "options": {
    "reset": false
  }
}
```

### 2. Caché de RSS

Guardar RSS feeds en caché por 1 hora para evitar refetch constante:

**Añadir nodo de Redis/DB antes de Fetch RSS**:
- Check si RSS está en caché
- Si está y no ha expirado, usar datos cacheados
- Si no, fetch y guardar en caché

### 3. Queue System

Para escalabilidad, usar RabbitMQ o Redis Queue:
- Cron trigger añade usuarios a cola
- Worker workflow procesa de la cola
- Permite escalar horizontalmente

### 4. Monitoring

**Webhook de métricas**:
```javascript
// Al final del workflow
return [{
  json: {
    metric: "newsletter_sent",
    userId: $json.userId,
    timestamp: new Date().toISOString(),
    itemsCount: $json.itemsCount,
    duration: $workflow.duration
  }
}];
```

Enviar a servicio de analytics (Mixpanel, Segment, etc.)

---

## Checklist de Implementación

### Setup Inicial
- [ ] Crear cuenta en n8n.cloud o self-host n8n
- [ ] Configurar variables de entorno
- [ ] Obtener credenciales de SendGrid/Postmark
- [ ] Obtener API key de OpenAI
- [ ] Configurar autenticación con backend

### Workflow Principal
- [ ] Crear workflow "Newsletter Delivery"
- [ ] Configurar Cron trigger
- [ ] Implementar nodos de obtención de usuarios
- [ ] Implementar loop de fuentes RSS
- [ ] Configurar filtrado con IA
- [ ] Implementar generación de templates HTML
- [ ] Configurar envío de emails
- [ ] Añadir logging y error handling

### Workflows Auxiliares
- [ ] Crear "RSS Validation" webhook
- [ ] Crear "Test Email" webhook
- [ ] Testear endpoints desde frontend

### Testing
- [ ] Crear workflow de test con datos mock
- [ ] Validar cada template HTML en diferentes clientes
- [ ] Testear con diferentes timezones
- [ ] Verificar rate limits de APIs

### Production
- [ ] Activar workflow en producción
- [ ] Monitorear primeras ejecuciones
- [ ] Configurar alertas de errores
- [ ] Documentar troubleshooting común

---

**Versión**: 1.0  
**Fecha**: Enero 2026  
**Proyecto**: MyDailyDigest - n8n Workflows