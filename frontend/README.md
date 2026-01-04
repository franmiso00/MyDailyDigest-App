# MyDailyDigest - Frontend

Frontend de MyDailyDigest, un microSaaS que permite a los usuarios crear newsletters personalizadas a partir de fuentes RSS.

## Stack Tecnológico

- **React 18** con **TypeScript**
- **Vite** como build tool
- **Tailwind CSS** para estilos
- **React Router v6** para navegación
- **React Hook Form** + **Yup** para formularios y validación
- **Axios** para peticiones HTTP
- **React Hot Toast** para notificaciones
- **Lucide React** para iconos

## Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── common/         # Componentes base (Button, Input, Card, etc.)
│   ├── layout/         # Header, Footer, ProtectedRoute
│   └── features/       # Componentes específicos (SourceSelector, TopicSelector, etc.)
├── pages/              # Páginas principales
│   ├── Auth/           # Login, Register, VerifyEmail
│   ├── Onboarding/     # Flujo de configuración inicial
│   ├── Dashboard/      # Panel principal
│   └── Settings/       # Configuración de cuenta
├── context/            # Context providers (Auth, Config)
├── services/           # Servicios API
├── hooks/              # Custom hooks
├── utils/              # Utilidades
└── constants/          # Constantes y configuración
```

## Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Preview del build
npm run preview

# Linting
npm run lint
```

## Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Requerida: Clave pública de Clerk para autenticación
# Obtén tu clave en: https://dashboard.clerk.com
VITE_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# URL del backend API
VITE_API_URL=http://localhost:3000/api

# Entorno (opcional)
VITE_ENV=development
```

**Importante**: La variable `VITE_CLERK_PUBLISHABLE_KEY` es **requerida**. Sin ella, la aplicación no se iniciará correctamente.

## Características Implementadas

- ✅ Autenticación completa (registro, login, verificación de email)
- ✅ Onboarding de 3 pasos (fuentes, tópicos, entrega)
- ✅ Dashboard con resumen de configuración
- ✅ Página de configuración con tabs
- ✅ Diseño responsive mobile-first
- ✅ Sistema de diseño completo siguiendo identidad visual
- ✅ Manejo de errores y estados de carga
- ✅ Notificaciones toast
- ✅ Lazy loading de rutas
- ✅ Accesibilidad básica (ARIA labels, navegación por teclado)

## Identidad Visual

- **Color primario**: #2C5AA0
- **Tipografía**: Inter (fallback a system fonts)
- **Principios**: Minimalismo funcional, claridad sobre creatividad

## Próximos Pasos

- [ ] Integración completa con backend
- [ ] Tests unitarios e integración
- [ ] Optimización de imágenes
- [ ] PWA support
- [ ] Analytics
