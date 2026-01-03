import api from './api'

export interface Topic {
  id: string
  name: string
  parentId?: string
  children?: Topic[]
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
  getTopics: async (): Promise<TopicTree> => {
    const response = await api.get<TopicTree>('/topics')
    return response.data
  },

  getUserTopics: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/topics/user')
    return response.data
  },

  updateTopics: async (topicIds: string[]): Promise<void> => {
    await api.put('/topics/user', { topics: topicIds })
  },
}

