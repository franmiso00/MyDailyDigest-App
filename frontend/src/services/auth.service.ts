// Tipos mantenidos para compatibilidad con AuthContext
// La autenticación ahora se maneja completamente a través de Clerk

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  confirmPassword: string
}

export interface VerifyEmailData {
  token: string
}

