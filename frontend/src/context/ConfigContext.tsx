import type { ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'
import type { Source } from '../services/sources.service'
import type { DeliveryConfig } from '../services/delivery.service'

interface ConfigContextType {
  sources: Source[]
  topics: string[]
  delivery: DeliveryConfig | null
  updateSources: (sources: Source[]) => void
  updateTopics: (topics: string[]) => void
  updateDelivery: (delivery: DeliveryConfig) => void
  reset: () => void
}

const defaultDelivery: DeliveryConfig = {
  frequency: 'weekly',
  days: [1, 3, 5], // Monday, Wednesday, Friday
  time: '08:00',
  newsLimit: 10,
  template: 'minimalist',
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined)

export const ConfigProvider = ({ children }: { children: ReactNode }) => {
  const [sources, setSources] = useState<Source[]>([])
  const [topics, setTopics] = useState<string[]>([])
  const [delivery, setDelivery] = useState<DeliveryConfig | null>(defaultDelivery)

  const updateSources = (newSources: Source[]) => {
    setSources(newSources)
  }

  const updateTopics = (newTopics: string[]) => {
    setTopics(newTopics)
  }

  const updateDelivery = (newDelivery: DeliveryConfig) => {
    setDelivery(newDelivery)
  }

  const reset = () => {
    setSources([])
    setTopics([])
    setDelivery(defaultDelivery)
  }

  return (
    <ConfigContext.Provider
      value={{
        sources,
        topics,
        delivery,
        updateSources,
        updateTopics,
        updateDelivery,
        reset,
      }}
    >
      {children}
    </ConfigContext.Provider>
  )
}

export const useConfig = () => {
  const context = useContext(ConfigContext)
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider')
  }
  return context
}

