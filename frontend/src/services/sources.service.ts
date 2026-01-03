import api from './api'

export interface Source {
  id: string
  name: string
  url: string
  description?: string
  logo?: string
  isCustom?: boolean
}

export interface SourceCatalog {
  id: string
  name: string
  description: string
  url: string
  logo?: string
  category?: string
}

export const sourcesService = {
  getCatalog: async (): Promise<SourceCatalog[]> => {
    const response = await api.get<SourceCatalog[]>('/sources/catalog')
    return response.data
  },

  getUserSources: async (): Promise<Source[]> => {
    const response = await api.get<Source[]>('/sources/user')
    return response.data
  },

  addSource: async (source: { url: string; name?: string }): Promise<Source> => {
    const response = await api.post<Source>('/sources', source)
    return response.data
  },

  removeSource: async (id: string): Promise<void> => {
    await api.delete(`/sources/${id}`)
  },

  validateRSS: async (url: string): Promise<{ valid: boolean; title?: string }> => {
    const response = await api.post<{ valid: boolean; title?: string }>('/sources/validate', { url })
    return response.data
  },
}

