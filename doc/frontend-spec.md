# Especificaciones Técnicas del Frontend - MyDailyDigest

## 📋 Índice
1. [Stack Tecnológico](#stack-tecnológico)
2. [Arquitectura de la Aplicación](#arquitectura-de-la-aplicación)
3. [Estructura de Componentes](#estructura-de-componentes)
4. [Rutas y Navegación](#rutas-y-navegación)
5. [Gestión de Estado](#gestión-de-estado)
6. [Integración con Backend](#integración-con-backend)
7. [Diseño de Interfaces](#diseño-de-interfaces)
8. [Consideraciones de UX](#consideraciones-de-ux)
9. [Dependencias y Configuración](#dependencias-y-configuración)
10. [Checklist de Desarrollo](#checklist-de-desarrollo)

---

## Stack Tecnológico

### Core
- **Framework**: React 18+
- **Lenguaje**: JavaScript (ES6+) / TypeScript (recomendado para escalabilidad)
- **Build Tool**: Vite / Create React App
- **Hosting**: Replit

### Librerías Principales
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: React Context API + Hooks (MVP) / Redux Toolkit (V2)
- **Forms**: React Hook Form + Yup (validación)
- **UI Framework**: Tailwind CSS / Material-UI / Chakra UI
- **Icons**: React Icons / Lucide React
- **Notifications**: React Hot Toast / React Toastify

### Herramientas de Desarrollo
- **Linter**: ESLint
- **Formatter**: Prettier
- **Version Control**: Git

---

## Arquitectura de la Aplicación

```
src/
├── components/           # Componentes reutilizables
│   ├── common/          # Botones, inputs, modales
│   ├── layout/          # Header, Footer, Sidebar
│   └── features/        # Componentes específicos por feature
├── pages/               # Vistas/páginas principales
│   ├── Auth/            # Login, Register, VerifyEmail
│   ├── Onboarding/      # Flujo de configuración inicial
│   ├── Dashboard/       # Panel principal del usuario
│   └── Settings/        # Configuración de cuenta
├── hooks/               # Custom hooks
├── context/             # Context providers
├── services/            # API calls y lógica de negocio
├── utils/               # Funciones auxiliares
├── constants/           # Constantes y configuración
├── assets/              # Imágenes, iconos, fuentes
└── App.jsx              # Componente raíz
```

---

## Estructura de Componentes

### 1. Componentes Comunes (`components/common/`)

#### Button
```jsx
<Button 
  variant="primary|secondary|outline" 
  size="sm|md|lg"
  onClick={handleClick}
  loading={isLoading}
  disabled={isDisabled}
>
  Click me
</Button>
```

#### Input
```jsx
<Input 
  type="text|email|url" 
  placeholder="Ingresa tu email"
  value={value}
  onChange={handleChange}
  error={errorMessage}
/>
```

#### Modal
```jsx
<Modal 
  isOpen={isOpen} 
  onClose={handleClose}
  title="Título del modal"
>
  {children}
</Modal>
```

#### Card
```jsx
<Card>
  <CardHeader>Título</CardHeader>
  <CardBody>Contenido</CardBody>
  <CardFooter>Acciones</CardFooter>
</Card>
```

### 2. Layout Components (`components/layout/`)

#### Header
- Logo de MyDailyDigest
- Navegación principal
- Menú de usuario (avatar, dropdown)
- Botón de configuración

#### Sidebar (opcional para dashboard)
- Navegación secundaria
- Acceso rápido a secciones
- Estado de configuración (progreso)

#### Footer
- Links legales (Términos, Privacidad)
- Copyright
- Social media links

### 3. Feature Components (`components/features/`)

#### SourceSelector
Componente para seleccionar fuentes RSS
- Buscador de medios predefinidos
- Lista de fuentes disponibles
- Input para URLs RSS personalizadas
- Preview de fuente seleccionada

#### TopicSelector
Selector jerárquico de tópicos
- Árbol de categorías expandible
- Checkboxes para selección múltiple
- Filtro de búsqueda
- Contador de tópicos seleccionados

#### TemplatePreview
Vista previa de plantillas de email
- Galería de plantillas disponibles
- Vista previa interactiva
- Selector de plantilla activa

#### ScheduleConfig
Configurador de horarios
- Selector de días de la semana
- Time picker para hora de envío
- Toggle para activar/desactivar

---

## Rutas y Navegación

### Estructura de Rutas

```jsx
// App.jsx o routes.jsx
<Routes>
  {/* Rutas públicas */}
  <Route path="/" element={<Landing />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/verify-email" element={<VerifyEmail />} />
  
  {/* Rutas protegidas */}
  <Route element={<ProtectedRoute />}>
    <Route path="/onboarding" element={<Onboarding />}>
      <Route path="sources" element={<OnboardingSources />} />
      <Route path="topics" element={<OnboardingTopics />} />
      <Route path="delivery" element={<OnboardingDelivery />} />
    </Route>
    
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/settings" element={<Settings />} />
  </Route>
  
  {/* 404 */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

### Guards y Protección de Rutas

```jsx
// ProtectedRoute.jsx
const ProtectedRoute = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" />;
  
  return <Outlet />;
};
```

---

## Gestión de Estado

### 1. Context API (MVP)

#### AuthContext
```jsx
// context/AuthContext.jsx
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const login = async (credentials) => { /* ... */ };
  const logout = () => { /* ... */ };
  const register = async (userData) => { /* ... */ };
  
  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

#### ConfigContext
```jsx
// context/ConfigContext.jsx
const ConfigContext = createContext();

export const ConfigProvider = ({ children }) => {
  const [sources, setSources] = useState([]);
  const [topics, setTopics] = useState([]);
  const [delivery, setDelivery] = useState({});
  
  const updateSources = (newSources) => { /* ... */ };
  const updateTopics = (newTopics) => { /* ... */ };
  const updateDelivery = (newDelivery) => { /* ... */ };
  
  return (
    <ConfigContext.Provider value={{ 
      sources, topics, delivery,
      updateSources, updateTopics, updateDelivery 
    }}>
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => useContext(ConfigContext);
```

### 2. Custom Hooks

```jsx
// hooks/useForm.js
export const useForm = (initialValues, validationSchema) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  
  // Lógica de validación y manejo de cambios
  
  return { values, errors, touched, handleChange, handleBlur, handleSubmit };
};

// hooks/useApi.js
export const useApi = (apiFunc) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const execute = async (...params) => {
    setLoading(true);
    try {
      const response = await apiFunc(...params);
      setData(response.data);
      return response.data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  return { data, loading, error, execute };
};
```

---

## Integración con Backend

### API Service Layer

```jsx
// services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para añadir token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Módulos de API

```jsx
// services/auth.service.js
import api from './api';

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  verifyEmail: (token) => api.post('/auth/verify', { token }),
  logout: () => api.post('/auth/logout')
};

// services/user.service.js
export const userService = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/profile', data),
  getPreferences: () => api.get('/user/preferences'),
  updatePreferences: (prefs) => api.put('/user/preferences', prefs)
};

// services/sources.service.js
export const sourcesService = {
  getCatalog: () => api.get('/sources/catalog'),
  getUserSources: () => api.get('/sources/user'),
  addSource: (source) => api.post('/sources', source),
  removeSource: (id) => api.delete(`/sources/${id}`),
  validateRSS: (url) => api.post('/sources/validate', { url })
};

// services/topics.service.js
export const topicsService = {
  getTopics: () => api.get('/topics'),
  getUserTopics: () => api.get('/topics/user'),
  updateTopics: (topics) => api.put('/topics/user', { topics })
};

// services/delivery.service.js
export const deliveryService = {
  getConfig: () => api.get('/delivery/config'),
  updateConfig: (config) => api.put('/delivery/config', config),
  testEmail: () => api.post('/delivery/test')
};
```

---

## Diseño de Interfaces

### 1. Landing Page (`pages/Landing.jsx`)

**Objetivo**: Presentar el producto y convertir visitantes en usuarios

**Secciones**:
- Hero section con CTA principal
- Características destacadas (3 pasos del proceso)
- Pricing (Gratis vs Pro)
- Testimonials / Social proof
- Footer con links

**CTA**: "Comenzar gratis" → `/register`

---

### 2. Registro (`pages/Auth/Register.jsx`)

**Campos**:
- Email (validación de formato)
- Contraseña (mínimo 8 caracteres, con requisitos)
- Confirmar contraseña
- Checkbox de términos y condiciones

**Validaciones**:
```jsx
const schema = yup.object({
  email: yup.string().email('Email inválido').required('Requerido'),
  password: yup.string()
    .min(8, 'Mínimo 8 caracteres')
    .matches(/[A-Z]/, 'Debe contener una mayúscula')
    .matches(/[0-9]/, 'Debe contener un número')
    .required('Requerido'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden')
    .required('Requerido'),
  terms: yup.boolean().oneOf([true], 'Debes aceptar los términos')
});
```

**Flujo**:
1. Usuario completa formulario
2. Submit → POST `/api/auth/register`
3. Mensaje de éxito: "Revisa tu email para verificar tu cuenta"
4. Redirect → `/verify-email`

---

### 3. Verificación de Email (`pages/Auth/VerifyEmail.jsx`)

**Funcionalidad**:
- Mensaje de confirmación
- Input para código de verificación (6 dígitos)
- Botón "Reenviar código"
- Contador de tiempo (60s)

**Flujo**:
1. Usuario ingresa código
2. Submit → POST `/api/auth/verify`
3. Si exitoso → Redirect a `/onboarding/sources`

---

### 4. Login (`pages/Auth/Login.jsx`)

**Campos**:
- Email
- Contraseña
- Checkbox "Recordarme"
- Link "¿Olvidaste tu contraseña?"

**Flujo**:
1. Submit → POST `/api/auth/login`
2. Guardar token en localStorage
3. Redirect → `/dashboard` (si ya configuró) o `/onboarding/sources`

---

### 5. Onboarding - Paso 1: Fuentes (`pages/Onboarding/Sources.jsx`)

**Layout**:
```
┌─────────────────────────────────────────────────┐
│  [Logo]          Paso 1 de 3: Fuentes          │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                 │
│  Selecciona tus fuentes de noticias            │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 🔍 Buscar medios...                     │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  Medios Predefinidos:                          │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ [ ] El   │ │ [ ] BBC  │ │ [ ] CNN  │       │
│  │     País │ │     News │ │          │       │
│  └──────────┘ └──────────┘ └──────────┘       │
│                                                 │
│  O añade tu propia fuente RSS:                 │
│  ┌─────────────────────────────────────────┐   │
│  │ https://example.com/rss                 │   │
│  └─────────────────────────────────────────┘   │
│  [+ Añadir fuente]                             │
│                                                 │
│  Tus fuentes seleccionadas (0/3):              │
│  [Lista vacía]                                  │
│                                                 │
│  [Cancelar]                    [Siguiente →]   │
└─────────────────────────────────────────────────┘
```

**Componentes**:
- `SourceCard`: Card con logo, nombre, descripción, checkbox
- `CustomSourceInput`: Input + botón de validación
- `SelectedSourcesList`: Lista con posibilidad de eliminar

**Validaciones**:
- MVP: Máximo 3 fuentes
- URL RSS debe ser válida (validar con backend)
- No duplicados

---

### 6. Onboarding - Paso 2: Tópicos (`pages/Onboarding/Topics.jsx`)

**Layout**:
```
┌─────────────────────────────────────────────────┐
│  [Logo]          Paso 2 de 3: Intereses        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                 │
│  ¿Qué temas te interesan?                      │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 🔍 Buscar tópicos...                    │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ▼ Tecnología (3 seleccionados)                │
│    [ ] Inteligencia Artificial                 │
│    [✓] Desarrollo Web                          │
│    [✓] Ciberseguridad                          │
│    [ ] Blockchain                              │
│                                                 │
│  ▼ Negocios                                    │
│    [✓] Startups                                │
│    [ ] Marketing                               │
│    [ ] Finanzas                                │
│                                                 │
│  ► Deportes (0 seleccionados)                  │
│                                                 │
│  [← Anterior]                  [Siguiente →]   │
└─────────────────────────────────────────────────┘
```

**Componentes**:
- `TopicCategory`: Accordion con categoría principal
- `TopicCheckbox`: Checkbox con subcategoría
- `TopicSearchFilter`: Filtro de búsqueda

**Funcionalidad**:
- Árbol colapsable/expandible
- Selección múltiple
- Contador de seleccionados por categoría
- Búsqueda que resalta coincidencias

---

### 7. Onboarding - Paso 3: Entrega (`pages/Onboarding/Delivery.jsx`)

**Layout**:
```
┌─────────────────────────────────────────────────┐
│  [Logo]       Paso 3 de 3: Configuración       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│                                                 │
│  ¿Cuándo quieres recibir tu newsletter?       │
│                                                 │
│  Frecuencia:                                   │
│  ( ) Diaria  (•) Semanal                       │
│                                                 │
│  Días de envío (si es semanal):                │
│  [L] [M] [M] [J] [V] [S] [D]                  │
│   ✓   ✓                                        │
│                                                 │
│  Hora de envío:                                │
│  ┌──────┐ ┌──────┐                            │
│  │  08  │:│  00  │ [AM/PM]                    │
│  └──────┘ └──────┘                            │
│                                                 │
│  Límite de noticias:                           │
│  ┌──────┐                                      │
│  │  10  │ noticias por envío                  │
│  └──────┘                                      │
│                                                 │
│  Plantilla:                                    │
│  [Minimalista] [Magazine] [Resumen IA]        │
│      ✓                                         │
│                                                 │
│  [← Anterior]                  [Finalizar]     │
└─────────────────────────────────────────────────┘
```

**Componentes**:
- `FrequencySelector`: Radio buttons
- `DaySelector`: Botones de días con toggle
- `TimePicker`: Input con formato HH:MM
- `NewsLimitInput`: Number input con min/max
- `TemplateSelector`: Galería de templates con preview

**Validaciones**:
- Si semanal, al menos 1 día seleccionado
- Hora válida (formato 24h)
- Límite: MVP = 5-15 noticias

---

### 8. Dashboard (`pages/Dashboard.jsx`)

**Layout**:
```
┌─────────────────────────────────────────────────┐
│ [Logo]  Dashboard  Settings  [Avatar ▼]        │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tu configuración actual                       │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 📰 Fuentes (3)                          │   │
│  │ El País, BBC News, TechCrunch           │   │
│  │                          [Editar]       │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 🏷️ Tópicos (5)                          │   │
│  │ IA, Startups, Desarrollo Web...        │   │
│  │                          [Editar]       │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 📧 Próximo envío                        │   │
│  │ Lunes 06/01/2026 a las 08:00           │   │
│  │                [Ver configuración]      │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │ 📊 Estadísticas (V2)                    │   │
│  │ Emails enviados: 12                     │   │
│  │ Tasa de apertura: 65%                   │   │
│  └─────────────────────────────────────────┘   │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Secciones**:
- Resumen de configuración actual
- Acceso rápido a edición
- Próximo envío programado
- (V2) Estadísticas de emails

---

### 9. Settings (`pages/Settings.jsx`)

**Tabs**:
1. **Perfil**: Email, contraseña, datos personales
2. **Fuentes**: Gestión completa de fuentes RSS
3. **Tópicos**: Gestión completa de intereses
4. **Entrega**: Configuración de horarios y formato
5. **Cuenta**: Eliminar cuenta, exportar datos

---

## Consideraciones de UX

### 1. Estados de Carga
- Skeleton loaders para contenido que se carga
- Spinners para acciones (botones)
- Progress bar en onboarding

### 2. Mensajes de Error
```jsx
// Ejemplo de manejo de errores
const ErrorMessage = ({ error }) => {
  const errorMessages = {
    'AUTH_FAILED': 'Email o contraseña incorrectos',
    'EMAIL_EXISTS': 'Este email ya está registrado',
    'INVALID_RSS': 'La URL RSS no es válida',
    'NETWORK_ERROR': 'Error de conexión. Intenta de nuevo.'
  };
  
  return (
    <div className="error-banner">
      {errorMessages[error.code] || 'Ocurrió un error inesperado'}
    </div>
  );
};
```

### 3. Validaciones en Tiempo Real
- Email: Validar formato al blur
- URLs RSS: Validar antes de añadir
- Contraseña: Mostrar requisitos en tiempo real

### 4. Feedback Visual
- Toast notifications para acciones exitosas
- Badges con contadores
- Estados activos en selecciones

### 5. Accesibilidad
- Labels en todos los inputs
- Contraste WCAG AA mínimo
- Navegación por teclado
- ARIA labels en componentes interactivos

### 6. Responsive Design
**Breakpoints**:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

**Prioridades móvil**:
- Navegación hamburger
- Cards apiladas verticalmente
- Inputs full-width
- Botones prominentes

---

## Dependencias y Configuración

### package.json
```json
{
  "name": "mydailydigest-frontend",
  "version": "1.0.0",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "react-hook-form": "^7.48.0",
    "yup": "^1.3.0",
    "react-hot-toast": "^2.4.0",
    "react-icons": "^4.12.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

### Variables de Entorno (.env)
```bash
REACT_APP_API_URL=https://api.mydailydigest.com
REACT_APP_ENV=development
REACT_APP_GA_ID=UA-XXXXXXXXX-X
```

### Configuración de Tailwind (tailwind.config.js)
```js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2C5AA0',
        secondary: '#5AB1D0',
        accent: '#F4A261',
        danger: '#E76F51',
        success: '#2A9D8F'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
```

---

## Checklist de Desarrollo

### Fase 1: Setup y Estructura Base
- [ ] Inicializar proyecto con Vite/CRA
- [ ] Configurar ESLint + Prettier
- [ ] Configurar Tailwind CSS
- [ ] Crear estructura de carpetas
- [ ] Configurar React Router
- [ ] Crear componentes de layout base

### Fase 2: Autenticación
- [ ] Crear página de registro
- [ ] Crear página de login
- [ ] Implementar verificación de email
- [ ] Crear AuthContext
- [ ] Implementar ProtectedRoute
- [ ] Conectar con API de autenticación

### Fase 3: Onboarding
- [ ] Implementar selector de fuentes
- [ ] Implementar selector de tópicos
- [ ] Implementar configuración de entrega
- [ ] Crear navegación entre pasos
- [ ] Guardar progreso en backend
- [ ] Validaciones completas

### Fase 4: Dashboard
- [ ] Crear vista de dashboard
- [ ] Mostrar resumen de configuración
- [ ] Implementar edición rápida
- [ ] Mostrar próximo envío

### Fase 5: Settings
- [ ] Crear página de configuración
- [ ] Implementar tabs de navegación
- [ ] Permitir edición completa de preferencias
- [ ] Implementar gestión de cuenta

### Fase 6: Polish y Optimización
- [ ] Añadir skeleton loaders
- [ ] Implementar manejo de errores global
- [ ] Añadir toast notifications
- [ ] Optimizar imágenes y assets
- [ ] Testing (unitario + integración)
- [ ] Accesibilidad (WCAG AA)
- [ ] Performance optimization

### Fase 7: Deploy
- [ ] Configurar variables de entorno
- [ ] Build de producción
- [ ] Deploy a Replit
- [ ] Configurar dominio
- [ ] Monitoreo y analytics

---

## Notas Adicionales

### Buenas Prácticas

1. **Componentización**: Mantener componentes pequeños y reutilizables
2. **Separación de responsabilidades**: Lógica de negocio en services, no en componentes
3. **Manejo de errores**: Try-catch en todas las llamadas a API
4. **Performance**: Usar React.memo y useMemo para componentes pesados
5. **Testing**: Escribir tests para componentes críticos
6. **Code review**: Peer review antes de merge a main

### Recursos de Referencia

- [React Docs](https://react.dev)
- [React Router](https://reactrouter.com)
- [Tailwind CSS](https://tailwindcss.com)
- [React Hook Form](https://react-hook-form.com)
- [Axios](https://axios-http.com)

---

**Fecha de última actualización**: Enero 2026  
**Versión**: 1.0.0  
**Autor**: Equipo MyDailyDigest