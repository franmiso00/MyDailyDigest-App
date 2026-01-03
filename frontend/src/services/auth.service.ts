import api from './api'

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

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
    verified: boolean
  }
}

export const authService = {
  login: async (credentials: LoginCredentials) => {
    const response = await api.post<AuthResponse>('/auth/login', credentials)
    return response.data
  },

  register: async (userData: RegisterData) => {
    const response = await api.post<AuthResponse>('/auth/register', userData)
    return response.data
  },

  verifyEmail: async (data: VerifyEmailData) => {
    const response = await api.post<AuthResponse>('/auth/verify', data)
    return response.data
  },

  logout: async () => {
    await api.post('/auth/logout')
  },
}

