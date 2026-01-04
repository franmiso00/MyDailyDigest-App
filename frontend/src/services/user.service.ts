import api from './api'

export type LanguageCode = 'es' | 'en' | 'fr' | 'de' | 'it' | 'pt' | 'ca' | 'eu' | 'gl'

export interface UserProfile {
  id: string
  email: string
  verified: boolean
  language: LanguageCode
  createdAt: string
}

export interface UserPreferences {
  sources: string[]
  topics: string[]
  delivery: {
    frequency: 'daily' | 'weekly'
    days?: number[]
    time: string
    newsLimit: number
    template: string
  }
}

export const userService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>('/user/profile')
    return response.data
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put<UserProfile>('/user/profile', data)
    return response.data
  },

  getPreferences: async (): Promise<UserPreferences> => {
    const response = await api.get<UserPreferences>('/user/preferences')
    return response.data
  },

  updatePreferences: async (prefs: Partial<UserPreferences>): Promise<UserPreferences> => {
    const response = await api.put<UserPreferences>('/user/preferences', prefs)
    return response.data
  },
}

