import api from './api'

export interface DeliveryConfig {
  frequency: 'daily' | 'weekly'
  days?: number[] // 0-6 (Sunday-Saturday) for weekly
  time: string // HH:MM format
  newsLimit: number
  template: 'minimalist' | 'magazine' | 'ai-summary'
}

export const deliveryService = {
  getConfig: async (): Promise<DeliveryConfig> => {
    const response = await api.get<DeliveryConfig>('/delivery/config')
    return response.data
  },

  updateConfig: async (config: DeliveryConfig): Promise<DeliveryConfig> => {
    const response = await api.put<DeliveryConfig>('/delivery/config', config)
    return response.data
  },

  testEmail: async (): Promise<void> => {
    await api.post('/delivery/test')
  },
}

