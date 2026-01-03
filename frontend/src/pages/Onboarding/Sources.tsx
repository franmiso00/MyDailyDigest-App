import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConfig } from '../../hooks/useConfig'
import { SourceSelector } from '../../components/features/SourceSelector'
import { Button, Card, CardHeader, CardBody } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import type { SourceCatalog } from '../../services/sources.service'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export const OnboardingSources = () => {
  const navigate = useNavigate()
  const { sources, updateSources } = useConfig()
  const [catalog, setCatalog] = useState<SourceCatalog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCatalog = async () => {
      // TEMPORAL: Catálogo mock para desarrollo sin backend
      try {
        // const data = await sourcesService.getCatalog()
        // setCatalog(data)
        
        // Catálogo mock para desarrollo
        const mockCatalog: SourceCatalog[] = [
          { id: 'elpais', name: 'El País', description: 'Noticias de España e internacionales', url: 'https://elpais.com/rss', category: 'General' },
          { id: 'bbc', name: 'BBC News', description: 'Noticias internacionales', url: 'https://bbc.com/rss', category: 'General' },
          { id: 'techcrunch', name: 'TechCrunch', description: 'Tecnología y startups', url: 'https://techcrunch.com/rss', category: 'Tecnología' },
          { id: 'wired', name: 'Wired', description: 'Tecnología y cultura digital', url: 'https://wired.com/rss', category: 'Tecnología' },
          { id: 'theverge', name: 'The Verge', description: 'Tecnología y ciencia', url: 'https://theverge.com/rss', category: 'Tecnología' },
        ]
        setCatalog(mockCatalog)
      } catch (error) {
        toast.error('Error al cargar el catálogo de fuentes')
      } finally {
        setLoading(false)
      }
    }
    loadCatalog()
  }, [])

  const handleNext = () => {
    if (sources.length === 0) {
      toast.error('Selecciona al menos una fuente')
      return
    }
    navigate(ROUTES.ONBOARDING.TOPICS)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-primary">Paso 1 de 3</span>
            <span className="text-sm text-gray-500">Fuentes</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '33.33%' }} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-bold text-gray-900">Selecciona tus fuentes de noticias</h1>
            <p className="text-gray-500 mt-2">
              Elige de nuestro catálogo o añade tus propias URLs RSS (máximo 3 en el plan gratuito)
            </p>
          </CardHeader>
          <CardBody>
            <SourceSelector
              selectedSources={sources}
              onSourcesChange={updateSources}
              catalog={catalog}
              maxSources={3}
            />

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <Button variant="ghost" onClick={() => navigate(ROUTES.DASHBOARD)}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={handleNext} disabled={sources.length === 0}>
                Siguiente →
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

