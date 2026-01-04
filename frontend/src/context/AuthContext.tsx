import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useState } from 'react'
import { useUser, useAuth as useClerkAuth } from '@clerk/clerk-react'
import type { LoginCredentials, RegisterData, VerifyEmailData } from '../services/auth.service'
import type { UserProfile } from '../services/user.service'
import { userService } from '../services/user.service'

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  verifyEmail: (data: VerifyEmailData) => Promise<void>
  updateUser: (userData: Partial<UserProfile>) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { user: clerkUser, isLoaded: clerkLoaded } = useUser()
  const { signOut } = useClerkAuth()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  // Sincronizar usuario de Clerk con perfil de la BD
  useEffect(() => {
    const syncUser = async () => {
      if (!clerkLoaded) {
        return
      }

      if (!clerkUser) {
        setUser(null)
        setLoading(false)
        return
      }

      try {
        // Obtener perfil del usuario desde la BD
        const profile = await userService.getProfile()
        setUser(profile)
      } catch (error: any) {
        console.error('Error loading user profile:', error)
        // Si no existe en la BD o hay un error de conexión, crear un perfil básico desde Clerk
        const primaryEmail = clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
        if (primaryEmail) {
          setUser({
            id: clerkUser.id,
            email: primaryEmail.emailAddress,
            verified: clerkUser.emailAddresses[0]?.verification?.status === 'verified',
            language: 'es',
            createdAt: clerkUser.createdAt?.toISOString() || new Date().toISOString(),
          })
        } else {
          // Si no hay email, al menos establecer un usuario básico
          setUser({
            id: clerkUser.id,
            email: '',
            verified: false,
            language: 'es',
            createdAt: clerkUser.createdAt?.toISOString() || new Date().toISOString(),
          })
        }
      } finally {
        setLoading(false)
      }
    }

    // Agregar un pequeño delay para evitar problemas de timing
    const timeoutId = setTimeout(() => {
      syncUser().catch((error) => {
        console.error('Error in syncUser:', error)
        setLoading(false)
      })
    }, 100)

    return () => clearTimeout(timeoutId)
  }, [clerkUser, clerkLoaded])

  const login = async (_credentials: LoginCredentials) => {
    // Clerk maneja el login, esta función se mantiene para compatibilidad
    // pero el login real se hace a través de los componentes de Clerk
    throw new Error('Use Clerk SignIn component instead')
  }

  const register = async (_userData: RegisterData) => {
    // Clerk maneja el registro, esta función se mantiene para compatibilidad
    // pero el registro real se hace a través de los componentes de Clerk
    throw new Error('Use Clerk SignUp component instead')
  }

  const verifyEmail = async (_data: VerifyEmailData) => {
    // Clerk maneja la verificación de email automáticamente
    // Esta función se mantiene para compatibilidad pero no hace nada
    console.log('Email verification is handled by Clerk')
  }

  const updateUser = (userData: Partial<UserProfile>) => {
    if (user) {
      setUser({ ...user, ...userData })
    }
  }

  const logout = async () => {
    try {
      await signOut()
      setUser(null)
      // Usar window.location en lugar de navigate para evitar problemas con el router
      window.location.href = '/login'
    } catch (error) {
      console.error('Error during logout:', error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

