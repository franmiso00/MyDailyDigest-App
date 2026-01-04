import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import './index.css'
import App from './App.tsx'

// Logging para diagnóstico
console.log('🚀 Iniciando aplicación...')
console.log('📍 VITE_CLERK_PUBLISHABLE_KEY:', import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ? '✅ Configurada' : '❌ Faltante')
console.log('📍 VITE_API_URL:', import.meta.env.VITE_API_URL || 'No configurada')

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const rootElement = document.getElementById('root')

if (!rootElement) {
  console.error('❌ No se encontró el elemento #root')
  throw new Error('No se encontró el elemento #root en el DOM')
}

// Si no hay clave de Clerk, mostrar un mensaje útil en lugar de romper la app
if (!publishableKey) {
  console.warn('⚠️ VITE_CLERK_PUBLISHABLE_KEY no está configurada')
  rootElement.innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: system-ui, -apple-system, sans-serif; padding: 20px;">
      <div style="max-width: 600px; text-align: center;">
        <h1 style="color: #DC3545; margin-bottom: 16px;">⚠️ Variable de Entorno Faltante</h1>
        <p style="color: #212529; margin-bottom: 8px; font-size: 16px;">
          Falta la variable de entorno <strong>VITE_CLERK_PUBLISHABLE_KEY</strong>
        </p>
        <p style="color: #6C757D; margin-bottom: 24px; font-size: 14px;">
          Crea un archivo <code style="background: #F8F9FA; padding: 2px 6px; border-radius: 4px;">.env</code> en la raíz del proyecto frontend con:
        </p>
        <pre style="background: #F8F9FA; padding: 16px; border-radius: 8px; text-align: left; overflow-x: auto; border: 1px solid #E9ECEF;">
VITE_CLERK_PUBLISHABLE_KEY=tu_clave_aqui
VITE_API_URL=http://localhost:3000/api
        </pre>
        <p style="color: #6C757D; margin-top: 16px; font-size: 12px;">
          Después de crear el archivo, reinicia el servidor de desarrollo.
        </p>
      </div>
    </div>
  `
} else {
  console.log('✅ Renderizando aplicación...')
  console.log('🔑 Clave de Clerk:', publishableKey.substring(0, 20) + '...')
  
  // Agregar un listener global para errores no capturados
  window.addEventListener('error', (event) => {
    console.error('❌ Error global capturado:', event.error)
  })
  
  window.addEventListener('unhandledrejection', (event) => {
    console.error('❌ Promise rechazada no manejada:', event.reason)
  })
  
  try {
    const root = createRoot(rootElement)
    
    // Renderizar con un pequeño delay para asegurar que el DOM esté listo
    setTimeout(() => {
      try {
        root.render(
          <StrictMode>
            <ClerkProvider publishableKey={publishableKey}>
              <App />
            </ClerkProvider>
          </StrictMode>,
        )
        console.log('✅ Aplicación renderizada correctamente')
      } catch (renderError) {
        console.error('❌ Error durante el renderizado:', renderError)
        throw renderError
      }
    }, 0)
  } catch (error) {
    console.error('❌ Error al renderizar la aplicación:', error)
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorStack = error instanceof Error ? error.stack : ''
    
    rootElement.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: center; min-height: 100vh; font-family: system-ui, -apple-system, sans-serif; padding: 20px; background: #F8F9FA;">
        <div style="max-width: 600px; text-align: center; background: white; padding: 32px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <h1 style="color: #DC3545; margin-bottom: 16px;">❌ Error al cargar la aplicación</h1>
          <p style="color: #212529; margin-bottom: 16px;">
            Ha ocurrido un error al intentar renderizar la aplicación.
          </p>
          <pre style="background: #F8F9FA; padding: 16px; border-radius: 8px; text-align: left; overflow-x: auto; border: 1px solid #E9ECEF; font-size: 12px; color: #DC3545; max-height: 300px; overflow-y: auto;">
${errorMessage}
${errorStack ? '\n\n' + errorStack : ''}
          </pre>
          <p style="color: #6C757D; margin-top: 16px; font-size: 12px;">
            Abre la consola del navegador (F12) para ver más detalles del error.
          </p>
          <button onclick="window.location.reload()" style="margin-top: 16px; padding: 8px 16px; background: #2C5AA0; color: white; border: none; border-radius: 4px; cursor: pointer;">
            Recargar página
          </button>
        </div>
      </div>
    `
  }
}
