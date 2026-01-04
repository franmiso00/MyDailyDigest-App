# Newsletter Templates - Technical Specification

**Project:** MyDailyDigest  
**Version:** MVP  
**Last Updated:** 2026-01-04  
**Target:** Fullstack Engineer

---

## Overview

This document defines the three newsletter templates for the MyDailyDigest MVP. Each template uses the same RSS feed data but presents different levels of information density to accommodate different user preferences and use cases.

**Key Design Principle:** All templates use only native RSS feed data (no AI processing required for MVP).

**Primary Color:** `#2C5AA0` (Blue)  
**Secondary Colors:** Black, White, Gray tones

---

## Template 1: "TITULARES" (Headlines)

### Purpose
Quick scan template for power users who want to see maximum number of articles with minimal detail. Optimized for mobile reading during commute.

### Use Cases
- Users with 5+ RSS sources configured
- Daily digest with 15-20 articles
- Quick morning scan (2-3 minutes reading time)
- Mobile-first users

### Visual Layout

```
┌─────────────────────────────────────────┐
│ MyDailyDigest                            │
│ 15 titulares del día                     │
├─────────────────────────────────────────┤
│                                          │
│ 1. Apple anuncia nuevos MacBook Pro     │
│    TechCrunch · 2h  [→]                  │
│                                          │
│ 2. La bolsa cierra con récord histórico │
│    El Economista · 3h  [→]               │
│                                          │
│ 3. OpenAI lanza GPT-5 beta              │
│    The Verge · 5h  [→]                   │
│                                          │
│ ... (continues to 15-20 items)           │
│                                          │
├─────────────────────────────────────────┤
│ 📊 Hoy: 20 artículos de 5 fuentes        │
└─────────────────────────────────────────┘
```

### Information Displayed

| Field | Shown | Notes |
|-------|-------|-------|
| Title | ✅ | Full title, no truncation |
| Description | ❌ | Not included |
| Source | ✅ | Feed source name |
| Published Time | ✅ | Relative (e.g., "2h", "1d") |
| Category | ❌ | Not included |
| Author | ❌ | Not included |
| Reading Time | ❌ | Not included |

### Data Structure Required

```json
{
  "user": {
    "name": "Fran",
    "email": "fran@example.com"
  },
  "digest": {
    "date": "04 Enero 2026",
    "templateType": "titulares",
    "totalArticles": 20,
    "totalSources": 5
  },
  "articles": [
    {
      "id": "article-001",
      "title": "Apple anuncia nuevos MacBook Pro con chip M4",
      "link": "https://techcrunch.com/2026/01/04/apple-macbook-m4",
      "source": {
        "name": "TechCrunch",
        "favicon": "https://techcrunch.com/favicon.ico"
      },
      "publishedRelative": "2h"
    },
    {
      "id": "article-002",
      "title": "La bolsa cierra con récord histórico",
      "link": "https://eleconomista.es/...",
      "source": {
        "name": "El Economista",
        "favicon": "https://eleconomista.es/favicon.ico"
      },
      "publishedRelative": "3h"
    }
  ]
}
```

### Implementation Notes

**HTML Email Constraints:**
- Use `<table>` based layout (no CSS Grid/Flexbox)
- Inline CSS only
- Max width: 600px
- Font stack: `Arial, Helvetica, sans-serif`

**N8N Processing:**
1. Fetch RSS feeds for user
2. Extract only: `title`, `link`, `pubDate`
3. Calculate relative time from `pubDate`
4. Sort by `pubDate` (newest first)
5. Limit to configured max articles (15-20 recommended)

**Performance:**
- Target email size: ~12KB
- Render time: <100ms
- Compatible with: Gmail, Outlook, Apple Mail, ProtonMail

---

## Template 2: "DIGEST" (Standard - Recommended)

### Purpose
Balanced template providing enough context for users to decide which articles to read. This is the **default recommended template** for most users.

### Use Cases
- Users with 3-5 RSS sources
- Daily digest with 8-12 articles
- Users who want preview before clicking
- Desktop and mobile users (responsive)

### Visual Layout

```
┌─────────────────────────────────────────┐
│ MyDailyDigest                            │
│ Tu digest del 04 Enero 2026              │
├─────────────────────────────────────────┤
│                                          │
│ ┌────────────────────────────────────┐  │
│ │ [TECNOLOGÍA]                        │  │
│ │                                     │  │
│ │ Apple anuncia nuevos MacBook Pro   │  │
│ │ con chip M4                         │  │
│ │                                     │  │
│ │ La nueva generación de MacBooks    │  │
│ │ incluye el chip M4 con mejoras en  │  │
│ │ rendimiento y eficiencia...        │  │
│ │                                     │  │
│ │ TechCrunch · 2h  [Leer más →]      │  │
│ └────────────────────────────────────┘  │
│                                          │
│ ┌────────────────────────────────────┐  │
│ │ [ECONOMÍA]                          │  │
│ │                                     │  │
│ │ La bolsa cierra con récord         │  │
│ │ histórico                           │  │
│ │                                     │  │
│ │ El índice cerró en máximos tras    │  │
│ │ buenos datos de empleo y sector    │  │
│ │ tecnológico...                      │  │
│ │                                     │  │
│ │ El Economista · 3h  [Leer más →]   │  │
│ └────────────────────────────────────┘  │
│                                          │
│ ... (8-12 articles total)                │
│                                          │
├─────────────────────────────────────────┤
│ 📰 10 artículos | ⏱️ ~20min lectura      │
└─────────────────────────────────────────┘
```

### Information Displayed

| Field | Shown | Notes |
|-------|-------|-------|
| Title | ✅ | Full title |
| Description | ✅ | Truncated to 150 chars + "..." |
| Source | ✅ | Feed source name |
| Published Time | ✅ | Relative (e.g., "2h", "1d") |
| Category | ✅ | From RSS or user topic config |
| Author | ❌ | Not included (V2 feature) |
| Reading Time | ✅ | Estimated total in footer |

### Data Structure Required

```json
{
  "user": {
    "name": "Fran",
    "email": "fran@example.com"
  },
  "digest": {
    "date": "04 Enero 2026",
    "templateType": "digest",
    "totalArticles": 10,
    "estimatedReadingTime": 20
  },
  "articles": [
    {
      "id": "article-001",
      "title": "Apple anuncia nuevos MacBook Pro con chip M4",
      "description": "La nueva generación de MacBooks incluye el chip M4 con mejoras significativas en rendimiento y eficiencia energética, según anunció la compañía hoy...",
      "descriptionTruncated": "La nueva generación de MacBooks incluye el chip M4 con mejoras en rendimiento y eficiencia...",
      "link": "https://techcrunch.com/2026/01/04/apple-macbook-m4",
      "source": {
        "name": "TechCrunch",
        "url": "https://techcrunch.com",
        "favicon": "https://techcrunch.com/favicon.ico"
      },
      "category": {
        "name": "Tecnología",
        "color": "#2C5AA0"
      },
      "publishedRelative": "2h"
    },
    {
      "id": "article-002",
      "title": "La bolsa cierra con récord histórico",
      "description": "El índice IBEX 35 cerró en máximos históricos tras conocerse buenos datos de empleo y resultados positivos del sector tecnológico...",
      "descriptionTruncated": "El índice cerró en máximos tras buenos datos de empleo y sector tecnológico...",
      "link": "https://eleconomista.es/...",
      "source": {
        "name": "El Economista",
        "url": "https://eleconomista.es",
        "favicon": "https://eleconomista.es/favicon.ico"
      },
      "category": {
        "name": "Economía",
        "color": "#2C5AA0"
      },
      "publishedRelative": "3h"
    }
  ]
}
```

### Implementation Notes

**Description Truncation Logic:**
```javascript
function truncateDescription(text, maxLength = 150) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}
```

**Category Color Mapping:**
- All categories use primary color `#2C5AA0` for MVP
- V2 can introduce category-specific colors

**Reading Time Estimation:**
```javascript
function estimateReadingTime(articles) {
  // Average reading speed: 200 words per minute
  // Assume avg article: 500 words = 2.5 min
  return Math.ceil(articles.length * 2);
}
```

**Card Styling:**
- Background: `#F8F9FA` (light gray)
- Border-left: `4px solid #2C5AA0`
- Padding: `20px`
- Margin-bottom: `20px`

---

## Template 3: "EXTENDED" (Maximum Detail)

### Purpose
Magazine-style template for users who want maximum context and prefer reading directly in email. Best for weekly digests or users with few sources.

### Use Cases
- Users with 1-3 RSS sources
- Weekly digest (5-6 carefully selected articles)
- Weekend reading sessions
- Users who prefer not to click through

### Visual Layout

```
┌─────────────────────────────────────────┐
│ MyDailyDigest                            │
│ Newsletter del Sábado                    │
│ 04 Enero 2026                            │
├─────────────────────────────────────────┤
│                                          │
│ ═══════════════════════════════════════ │
│ [🔵 TECNOLOGÍA]                          │
│                                          │
│ Apple anuncia nuevos MacBook Pro        │
│ con chip M4 y rediseño completo         │
│                                          │
│ Por Tim Bradshaw                         │
│ TechCrunch · Sábado 04 Ene, 08:30        │
│ ⏱️ 4 min lectura                         │
│ ─────────────────────────────────────── │
│                                          │
│ La nueva generación de MacBooks         │
│ incluye el chip M4 con mejoras          │
│ significativas en rendimiento y         │
│ eficiencia energética. Apple ha         │
│ rediseñado por completo la línea con    │
│ nuevas pantallas Mini-LED y un sistema  │
│ de refrigeración mejorado que permite   │
│ un rendimiento sostenido en tareas      │
│ profesionales como edición de video 8K. │
│                                          │
│      [📖 Leer artículo completo]         │
│                                          │
│ ═══════════════════════════════════════ │
│ [🟢 ECONOMÍA]                            │
│                                          │
│ La bolsa cierra con récord histórico    │
│ impulsada por el sector tech            │
│                                          │
│ Por María González                       │
│ El Economista · Sábado 04 Ene, 09:15     │
│ ⏱️ 6 min lectura                         │
│ ─────────────────────────────────────── │
│                                          │
│ El índice IBEX 35 cerró en máximos      │
│ históricos tras conocerse buenos datos  │
│ de empleo y resultados trimestrales     │
│ positivos del sector tecnológico...     │
│ (full description from RSS)              │
│                                          │
│      [📖 Leer artículo completo]         │
│                                          │
│ ... (5-6 articles maximum)               │
│                                          │
├─────────────────────────────────────────┤
│ 📚 6 artículos | ⏱️ ~25min total         │
│ Fuentes: TechCrunch (2), El Economista  │
│ (2), The Verge (1), Xataka (1)          │
└─────────────────────────────────────────┘
```

### Information Displayed

| Field | Shown | Notes |
|-------|-------|-------|
| Title | ✅ | Full title, can be longer |
| Description | ✅ | **Complete** from RSS feed |
| Source | ✅ | Feed source name + URL |
| Published Time | ✅ | Absolute (e.g., "Sábado 04 Ene, 08:30") |
| Category | ✅ | With emoji icon |
| Author | ✅ | From RSS `<author>` or `<dc:creator>` |
| Reading Time | ✅ | Per-article + total in footer |

### Data Structure Required

```json
{
  "user": {
    "name": "Fran",
    "email": "fran@example.com"
  },
  "digest": {
    "date": "04 Enero 2026",
    "dayName": "Sábado",
    "templateType": "extended",
    "totalArticles": 6,
    "totalReadingTime": 25,
    "sourceBreakdown": {
      "TechCrunch": 2,
      "El Economista": 2,
      "The Verge": 1,
      "Xataka": 1
    }
  },
  "articles": [
    {
      "id": "article-001",
      "title": "Apple anuncia nuevos MacBook Pro con chip M4 y rediseño completo",
      "description": "La nueva generación de MacBooks incluye el chip M4 con mejoras significativas en rendimiento y eficiencia energética. Apple ha rediseñado por completo la línea con nuevas pantallas Mini-LED y un sistema de refrigeración mejorado que permite un rendimiento sostenido en tareas profesionales como edición de video 8K. Los nuevos modelos estarán disponibles a partir de marzo.",
      "link": "https://techcrunch.com/2026/01/04/apple-macbook-m4",
      "source": {
        "name": "TechCrunch",
        "url": "https://techcrunch.com",
        "favicon": "https://techcrunch.com/favicon.ico"
      },
      "author": "Tim Bradshaw",
      "category": {
        "name": "Tecnología",
        "emoji": "🔵",
        "color": "#2C5AA0"
      },
      "published": {
        "dayName": "Sábado",
        "date": "04 Ene",
        "time": "08:30",
        "timestamp": "2026-01-04T08:30:00Z"
      },
      "readingTime": 4
    },
    {
      "id": "article-002",
      "title": "La bolsa cierra con récord histórico impulsada por el sector tech",
      "description": "El índice IBEX 35 cerró en máximos históricos tras conocerse buenos datos de empleo y resultados trimestrales positivos del sector tecnológico. Los inversores muestran optimismo ante las perspectivas de crecimiento económico para 2026...",
      "link": "https://eleconomista.es/...",
      "source": {
        "name": "El Economista",
        "url": "https://eleconomista.es",
        "favicon": "https://eleconomista.es/favicon.ico"
      },
      "author": "María González",
      "category": {
        "name": "Economía",
        "emoji": "🟢",
        "color": "#2C5AA0"
      },
      "published": {
        "dayName": "Sábado",
        "date": "04 Ene",
        "time": "09:15",
        "timestamp": "2026-01-04T09:15:00Z"
      },
      "readingTime": 6
    }
  ]
}
```

### Implementation Notes

**Reading Time Calculation:**
```javascript
function calculateReadingTime(text) {
  // Average reading speed: 200 words per minute
  const words = text.split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return Math.max(1, minutes); // Minimum 1 minute
}
```

**Author Extraction from RSS:**
```javascript
function extractAuthor(item) {
  return item.author || 
         item['dc:creator'] || 
         item.creator || 
         'Redacción';
}
```

**Source Breakdown for Footer:**
```javascript
function generateSourceBreakdown(articles) {
  const sources = {};
  articles.forEach(article => {
    const sourceName = article.source.name;
    sources[sourceName] = (sources[sourceName] || 0) + 1;
  });
  
  return Object.entries(sources)
    .map(([name, count]) => `${name} (${count})`)
    .join(', ');
}
```

**Category Emoji Mapping:**
```javascript
const categoryEmojis = {
  'Tecnología': '🔵',
  'Economía': '🟢',
  'Negocios': '💼',
  'Ciencia': '🔬',
  'Política': '🏛️',
  'Deportes': '⚽',
  'default': '📰'
};
```

---

## Technical Implementation Guide

### Database Schema

```sql
CREATE TABLE newsletter_templates (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  template_type VARCHAR(20) NOT NULL CHECK (template_type IN ('titulares', 'digest', 'extended')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### N8N Workflow Structure

1. **Cron Trigger** → Fires at configured delivery time
2. **Get Users** → Query users scheduled for this time
3. **For Each User:**
   - Fetch RSS feeds
   - Parse and filter articles
   - Build data structure based on `template_type`
   - Render HTML template
   - Send via email service
4. **Log Delivery** → Update delivery status

### Email Service Configuration

**Recommended Services:**
- SendGrid (Free tier: 100 emails/day)
- Postmark (Free tier: 100 emails/month)
- AWS SES (Very cheap, $0.10/1000 emails)

**Required Headers:**
```
From: MyDailyDigest <digest@mydailydigest.com>
Reply-To: noreply@mydailydigest.com
List-Unsubscribe: <mailto:unsubscribe@mydailydigest.com>
```

### HTML Email Boilerplate

```html
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>MyDailyDigest</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f4f4f4;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <!-- Main content table (600px width) -->
        <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff;">
          <!-- Header -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <h1 style="margin: 0; color: #2C5AA0; font-size: 24px;">MyDailyDigest</h1>
              <p style="margin: 5px 0 0 0; color: #666666; font-size: 14px;">Tu digest del 04 Enero 2026</p>
            </td>
          </tr>
          
          <!-- Articles go here -->
          
          <!-- Footer -->
          <tr>
            <td style="padding: 20px 30px; background-color: #f8f9fa; text-align: center;">
              <p style="margin: 0; color: #666666; font-size: 12px;">
                <a href="{{preferencesUrl}}" style="color: #2C5AA0; text-decoration: none;">Configurar preferencias</a> | 
                <a href="{{unsubscribeUrl}}" style="color: #666666; text-decoration: none;">Darme de baja</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
```

### Testing Checklist

- [ ] Test in Gmail (web + mobile app)
- [ ] Test in Outlook (2016, 2019, web)
- [ ] Test in Apple Mail (macOS + iOS)
- [ ] Test in ProtonMail
- [ ] Verify links are clickable
- [ ] Verify images load (if used)
- [ ] Check spam score with Mail Tester
- [ ] Verify unsubscribe link works
- [ ] Test with 5, 10, 15, 20 articles
- [ ] Test with missing data (no author, no description)

---

## Performance Benchmarks

| Template | Articles | HTML Size | Render Time | Mobile Load |
|----------|----------|-----------|-------------|-------------|
| Titulares | 20 | ~12KB | <50ms | <200ms |
| Digest | 10 | ~25KB | <100ms | <400ms |
| Extended | 6 | ~45KB | <150ms | <600ms |

**Gmail Clipping Threshold:** 102KB (all templates safely under this)

---

## Template Selection Logic (Frontend)

```javascript
const templateRecommendation = (sourcesCount, articleCount, frequency) => {
  if (frequency === 'weekly' || sourcesCount <= 2) {
    return 'extended';
  }
  
  if (sourcesCount >= 5 || articleCount >= 15) {
    return 'titulares';
  }
  
  return 'digest'; // default for most users
};
```

---

## API Endpoints Required

### Get User Template Preference
```
GET /api/users/:userId/template
Response: { templateType: 'digest' }
```

### Update User Template
```
PUT /api/users/:userId/template
Body: { templateType: 'extended' }
Response: { success: true, templateType: 'extended' }
```

### Preview Template (for frontend)
```
POST /api/templates/preview
Body: { templateType: 'digest', sampleData: {...} }
Response: { html: '...' }
```

---

## Common RSS Feed Fields Reference

```xml
<item>
  <title>Article Title</title>
  <link>https://example.com/article</link>
  <description><![CDATA[Article description or excerpt...]]></description>
  <pubDate>Sat, 04 Jan 2026 08:30:00 GMT</pubDate>
  <author>author@example.com (Author Name)</author>
  <dc:creator>Author Name</dc:creator>
  <category>Technology</category>
  <guid>unique-article-id</guid>
</item>
```

---

## Future Enhancements (V2)

- [ ] Image thumbnails in Digest and Extended templates
- [ ] AI-generated summaries option
- [ ] Dark mode template variant
- [ ] Custom color schemes per user
- [ ] Interactive elements (voting/bookmarking from email)
- [ ] AMP email support for faster loading

---

## Support & Troubleshooting

**Common Issues:**

1. **Email client not rendering correctly**
   - Use table-based layout
   - Inline all CSS
   - Test with Email on Acid

2. **Images not loading**
   - Use absolute URLs
   - Host images on CDN
   - Provide alt text

3. **Spam folder delivery**
   - Configure SPF/DKIM/DMARC
   - Avoid spam trigger words
   - Maintain clean sending reputation

---

**Document Version:** 1.0  
**Contact:** [Engineering Lead Email]  
**Repository:** [Link to code repository]