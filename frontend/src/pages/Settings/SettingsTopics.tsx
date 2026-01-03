import { useState, useEffect } from 'react'
import { TopicSelector } from '../../components/features/TopicSelector'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export const SettingsTopics = () => {
  const [topics, setTopics] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTopics = async () => {
      // TEMPORAL: Datos mock para desarrollo
      try {
        // const data = await topicsService.getUserTopics()
        const mockTopics = ['ai', 'web-dev', 'startups', 'cybersecurity']
        setTopics(mockTopics)
      } catch (error) {
        toast.error('Error al cargar los tópicos')
      } finally {
        setLoading(false)
      }
    }
    loadTopics()
  }, [])

  const handleTopicsChange = async (newTopics: string[]) => {
    // TEMPORAL: Guardado mock para desarrollo
    try {
      // await topicsService.updateTopics(newTopics)
      setTopics(newTopics)
      toast.success('Tópicos actualizados (modo desarrollo)')
    } catch (error) {
      toast.error('Error al actualizar los tópicos')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Tópicos</h2>
      <TopicSelector selectedTopics={topics} onTopicsChange={handleTopicsChange} />
    </div>
  )
}

