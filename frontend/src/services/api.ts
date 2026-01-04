import axios, { AxiosError } from 'axios'
import type { InternalAxiosRequestConfig } from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Función helper para obtener el token de Clerk
// En Clerk v5+, usamos getClerkInstance() para acceder al token fuera de componentes React
const getClerkToken = async (): Promise<string | null> => {
  try {
    // Importación dinámica para evitar problemas de carga circular
    const { getClerkInstance } = await import('@clerk/clerk-react')
    const clerk = getClerkInstance()
    
    if (!clerk) {
      return null
    }
    
    // Obtener la sesión actual
    const session = clerk.session
    if (!session) {
      return null
    }
    
    // Obtener el token de la sesión
    const token = await session.getToken()
    return token
  } catch (error) {
    // Silenciar errores si Clerk no está inicializado aún o no hay sesión activa
    return null
  }
}

// Interceptor para añadir token de Clerk
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await getClerkToken()
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch (error) {
      console.error('Error getting Clerk token:', error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clerk manejará la redirección automáticamente
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

