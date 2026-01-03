import type { ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'
import type { LoginCredentials, RegisterData, VerifyEmailData } from '../services/auth.service'
import type { UserProfile } from '../services/user.service'

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  register: (userData: RegisterData) => Promise<void>
  verifyEmail: (data: VerifyEmailData) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // TEMPORAL: Usuario mock para desarrollo sin autenticación
  const mockUser: UserProfile = {
    id: 'mock-user-id',
    email: 'demo@mydailydigest.com',
    verified: true,
    createdAt: new Date().toISOString(),
  }

  const [user, setUser] = useState<UserProfile | null>(mockUser)
  const loading = false

  // TEMPORAL: Comentado para desarrollo sin autenticación
  // useEffect(() => {
  //   const initAuth = async () => {
  //     const token = localStorage.getItem('token')
  //     if (token) {
  //       try {
  //         const profile = await userService.getProfile()
  //         setUser(profile)
  //       } catch (error) {
  //         localStorage.removeItem('token')
  //         setUser(null)
  //       }
  //     }
  //     setLoading(false)
  //   }

  //   initAuth()
  // }, [])

  const login = async (_credentials: LoginCredentials) => {
    // TEMPORAL: Mock login - siempre funciona
    // const response = await authService.login(credentials)
    // localStorage.setItem('token', response.token)
    setUser(mockUser)
  }

  const register = async (_userData: RegisterData) => {
    // TEMPORAL: Mock register - siempre funciona
    // const response = await authService.register(userData)
    // localStorage.setItem('token', response.token)
    setUser(mockUser)
  }

  const verifyEmail = async (_data: VerifyEmailData) => {
    // TEMPORAL: Mock verify - siempre funciona
    // const response = await authService.verifyEmail(data)
    // localStorage.setItem('token', response.token)
    setUser(mockUser)
  }

  const logout = () => {
    // TEMPORAL: Mock logout - mantiene usuario para desarrollo
    // localStorage.removeItem('token')
    // setUser(null)
    // authService.logout().catch(() => {
    //   // Ignore errors on logout
    // })
    // Para desarrollo, comentamos el logout para mantener acceso
    console.log('Logout deshabilitado en modo desarrollo')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, logout }}>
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

