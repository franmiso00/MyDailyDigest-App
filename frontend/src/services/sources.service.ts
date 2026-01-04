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
  getCatalog: async (): Promise<{ sources: SourceCatalog[] }> => {
    const response = await api.get<{ sources: SourceCatalog[] }>('/sources/catalog')
    return response.data
  },

  getUserSources: async (): Promise<{ sources: Source[] }> => {
    const response = await api.get<{ sources: Source[] }>('/sources/user')
    return response.data
  },

  addSource: async (source: { sourceId?: string; url?: string; name?: string }): Promise<Source> => {
    const response = await api.post<{ source: Source }>('/sources', source)
    // El backend retorna { source: {...} }
    return response.data.source
  },

  removeSource: async (id: string): Promise<void> => {
    await api.delete(`/sources/${id}`)
  },

  validateRSS: async (url: string): Promise<{ valid: boolean; title?: string }> => {
    const response = await api.post<{ valid: boolean; title?: string }>('/sources/validate', { url })
    return response.data
  },

  getSuggestions: async (selectedIds: string[]): Promise<SourceCatalog[]> => {
    const params = new URLSearchParams()
    selectedIds.forEach((id) => params.append('selected', id))
    const response = await api.get<{ suggestions: SourceCatalog[] }>(
      `/sources/suggestions?${params.toString()}`
    )
    return response.data.suggestions
  },
}

