import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../../components/layout/Header'
import { Sidebar } from '../../components/layout/Sidebar'
import { Card, CardHeader, CardBody, Spinner } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import type { Source } from '../../services/sources.service'
import type { DeliveryConfig } from '../../services/delivery.service'
import { TOPICS } from '../../constants/topics'
import { formatTime } from '../../utils/formatters'
import { Edit, Newspaper, Tag, Mail, Calendar } from 'lucide-react'
import { Button } from '../../components/common'
import toast from 'react-hot-toast'

export const Dashboard = () => {
  const navigate = useNavigate()
  const [sources, setSources] = useState<Source[]>([])
  const [topics, setTopics] = useState<string[]>([])
  const [delivery, setDelivery] = useState<DeliveryConfig | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      // TEMPORAL: Datos mock para desarrollo sin backend
      try {
        // const [sourcesData, topicsData, deliveryData] = await Promise.all([
        //   sourcesService.getUserSources(),
        //   topicsService.getUserTopics(),
        //   deliveryService.getConfig(),
        // ])
        
        // Datos mock para desarrollo
        const mockSources: Source[] = [
          { id: '1', name: 'El País', url: 'https://elpais.com/rss', description: 'Noticias de España' },
          { id: '2', name: 'BBC News', url: 'https://bbc.com/rss', description: 'Noticias internacionales' },
          { id: '3', name: 'TechCrunch', url: 'https://techcrunch.com/rss', description: 'Tecnología y startups' },
        ]
        const mockTopics = ['ai', 'web-dev', 'startups', 'cybersecurity']
        const mockDelivery: DeliveryConfig = {
          frequency: 'weekly',
          days: [1, 3, 5],
          time: '08:00',
          newsLimit: 10,
          template: 'minimalist',
        }
        
        setSources(mockSources)
        setTopics(mockTopics)
        setDelivery(mockDelivery)
      } catch (error) {
        toast.error('Error al cargar la configuración')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const getTopicName = (topicId: string): string => {
    for (const category of TOPICS) {
      const topic = category.children.find((t) => t.id === topicId)
      if (topic) return topic.name
    }
    return topicId
  }

  const getNextDeliveryDate = (): string => {
    if (!delivery) return 'No configurado'
    const now = new Date()
    const [hours, minutes] = delivery.time.split(':')
    const deliveryTime = new Date()
    deliveryTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0)

    if (delivery.frequency === 'daily') {
      if (deliveryTime <= now) {
        deliveryTime.setDate(deliveryTime.getDate() + 1)
      }
      return `${deliveryTime.toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })} a las ${formatTime(delivery.time)}`
    } else {
      // Weekly - find next selected day
      const selectedDays = delivery.days || []
      if (selectedDays.length === 0) return 'No configurado'

      let nextDay = now
      let attempts = 0
      while (attempts < 14) {
        const dayOfWeek = nextDay.getDay()
        if (selectedDays.includes(dayOfWeek) && nextDay > now) {
          nextDay.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0)
          return `${nextDay.toLocaleDateString('es-ES', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })} a las ${formatTime(delivery.time)}`
        }
        nextDay.setDate(nextDay.getDate() + 1)
        attempts++
      }
      return 'No configurado'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 px-6 lg:px-12 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Sources Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Newspaper className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Fuentes</h2>
                    <p className="text-sm text-gray-500">{sources.length} fuente(s)</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(ROUTES.SETTINGS.SOURCES)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              </div>
            </CardHeader>
            <CardBody>
              {sources.length > 0 ? (
                <div className="space-y-2">
                  {sources.slice(0, 3).map((source) => (
                    <div key={source.id} className="flex items-center gap-2 text-sm">
                      <span className="text-gray-900">{source.name}</span>
                      {source.isCustom && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          Personalizada
                        </span>
                      )}
                    </div>
                  ))}
                  {sources.length > 3 && (
                    <p className="text-sm text-gray-500">
                      +{sources.length - 3} fuente(s) más
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">No hay fuentes configuradas</p>
              )}
            </CardBody>
          </Card>

          {/* Topics Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Tag className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Tópicos</h2>
                    <p className="text-sm text-gray-500">{topics.length} tópico(s)</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(ROUTES.SETTINGS.TOPICS)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              </div>
            </CardHeader>
            <CardBody>
              {topics.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {topics.slice(0, 5).map((topicId) => (
                    <span
                      key={topicId}
                      className="text-xs bg-primary/10 text-primary px-2 py-1 rounded"
                    >
                      {getTopicName(topicId)}
                    </span>
                  ))}
                  {topics.length > 5 && (
                    <span className="text-xs text-gray-500">
                      +{topics.length - 5} más
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">No hay tópicos seleccionados</p>
              )}
            </CardBody>
          </Card>

          {/* Next Delivery Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Próximo envío</h2>
                    <p className="text-sm text-gray-500">Configuración de entrega</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(ROUTES.SETTINGS.DELIVERY)}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Ver configuración
                </Button>
              </div>
            </CardHeader>
            <CardBody>
              <div className="flex items-center gap-4">
                <Calendar className="h-6 w-6 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">{getNextDeliveryDate()}</p>
                  {delivery && (
                    <p className="text-sm text-gray-500 mt-1">
                      Frecuencia: {delivery.frequency === 'daily' ? 'Diaria' : 'Semanal'} •{' '}
                      {delivery.newsLimit} noticias • Plantilla: {delivery.template}
                    </p>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
        </main>
      </div>
    </div>
  )
}

