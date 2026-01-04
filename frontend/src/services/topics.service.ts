import api from './api'

export interface Topic {
  id: string
  name: string
  slug: string
  category: string
  parent?: string | null
  sourceCount?: number
}

export interface TopicTree {
  [key: string]: {
    name: string
    children: {
      [key: string]: string
    }
  }
}

export const topicsService = {
  getTopics: async (): Promise<Topic[]> => {
    const response = await api.get<{ topics: Topic[] }>('/topics')
    return response.data.topics
  },

  getUserTopics: async (): Promise<string[]> => {
    const response = await api.get<{ topics: string[] }>('/topics/user')
    return response.data.topics
  },

  updateTopics: async (topicIds: string[]): Promise<void> => {
    await api.put('/topics/user', { topics: topicIds })
  },

  getSuggestions: async (selectedSlugs: string[]): Promise<Topic[]> => {
    const params = new URLSearchParams()
    selectedSlugs.forEach((slug) => params.append('selected', slug))
    const response = await api.get<{ suggestions: Topic[] }>(
      `/topics/suggestions?${params.toString()}`
    )
    return response.data.suggestions
  },
}

