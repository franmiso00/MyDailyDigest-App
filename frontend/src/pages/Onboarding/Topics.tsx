import { useNavigate } from 'react-router-dom'
import { useConfig } from '../../hooks/useConfig'
import { TopicSelector } from '../../components/features/TopicSelector'
import { Button, Card, CardHeader, CardBody } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import toast from 'react-hot-toast'

export const OnboardingTopics = () => {
  const navigate = useNavigate()
  const { topics, updateTopics } = useConfig()

  const handleNext = () => {
    if (topics.length === 0) {
      toast.error('Selecciona al menos un tópico de interés')
      return
    }
    navigate(ROUTES.ONBOARDING.DELIVERY)
  }

  const handleBack = () => {
    navigate(ROUTES.ONBOARDING.SOURCES)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-primary">Paso 2 de 3</span>
            <span className="text-sm text-gray-500">Intereses</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '66.66%' }} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-bold text-gray-900">¿Qué temas te interesan?</h1>
            <p className="text-gray-500 mt-2">
              Selecciona los tópicos sobre los que quieres recibir noticias
            </p>
          </CardHeader>
          <CardBody>
            <TopicSelector selectedTopics={topics} onTopicsChange={updateTopics} />

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <Button variant="ghost" onClick={handleBack}>
                ← Anterior
              </Button>
              <Button variant="primary" onClick={handleNext} disabled={topics.length === 0}>
                Siguiente →
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

