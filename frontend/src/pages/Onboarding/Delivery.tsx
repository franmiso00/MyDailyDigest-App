import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useConfig } from '../../hooks/useConfig'
import { useAuth } from '../../hooks/useAuth'
import { FrequencySelector } from '../../components/features/FrequencySelector'
import { DaySelector } from '../../components/features/DaySelector'
import { TimePicker } from '../../components/features/TimePicker'
import { NewsLimitInput } from '../../components/features/NewsLimitInput'
import type { TemplateType } from '../../components/features/TemplateSelector'
import { TemplateSelector } from '../../components/features/TemplateSelector'
import { LanguageSelector } from '../../components/features/LanguageSelector'
import type { LanguageCode } from '../../services/user.service'
import { userService } from '../../services/user.service'
import { Button, Card, CardHeader, CardBody } from '../../components/common'
import { ROUTES } from '../../constants/routes'
import toast from 'react-hot-toast'

export const OnboardingDelivery = () => {
  const navigate = useNavigate()
  const { delivery, updateDelivery } = useConfig()
  const { user, updateUser } = useAuth()
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>(
    delivery?.frequency || 'weekly'
  )
  const [days, setDays] = useState<number[]>(delivery?.days || [1, 3, 5])
  const [time, setTime] = useState(delivery?.time || '08:00')
  const [newsLimit, setNewsLimit] = useState(delivery?.newsLimit || 10)
  const [template, setTemplate] = useState<TemplateType>(
    (delivery?.template as TemplateType) || 'minimalist'
  )
  const [language, setLanguage] = useState<LanguageCode>(user?.language || 'es')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleDayToggle = (day: number) => {
    if (days.includes(day)) {
      setDays(days.filter((d) => d !== day))
    } else {
      setDays([...days, day].sort())
    }
  }

  const validateTime = (timeStr: string): boolean => {
    const [hours, minutes] = timeStr.split(':')
    const hour = parseInt(hours, 10)
    const minute = parseInt(minutes, 10)
    return (
      !isNaN(hour) &&
      !isNaN(minute) &&
      hour >= 0 &&
      hour <= 23 &&
      minute >= 0 &&
      minute <= 59
    )
  }

  const handleFinish = async () => {
    // Validations
    if (frequency === 'weekly' && days.length === 0) {
      toast.error('Selecciona al menos un día para envío semanal')
      return
    }

    if (!validateTime(time)) {
      toast.error('Hora inválida. Usa formato HH:MM (24 horas)')
      return
    }

    if (newsLimit < 5 || newsLimit > 15) {
      toast.error('El límite de noticias debe estar entre 5 y 15')
      return
    }

    setIsSubmitting(true)
    try {
      const deliveryConfig = {
        frequency,
        days: frequency === 'weekly' ? days : undefined,
        time,
        newsLimit,
        template,
      }

      // TEMPORAL: Guardado mock para desarrollo sin backend
      // Save all configuration
      // await Promise.all([
      //   sourcesService.getUserSources().then(async (userSources) => {
      //     // Add new sources
      //     for (const source of sources) {
      //       if (!userSources.find((s) => s.id === source.id)) {
      //         await sourcesService.addSource({
      //           url: source.url,
      //           name: source.name,
      //         })
      //       }
      //     }
      //   }),
      //   topicsService.updateTopics(topics),
      //   deliveryService.updateConfig(deliveryConfig),
      //   userService.updateProfile({ language }),
      // ])

      updateDelivery(deliveryConfig)
      // Guardar idioma del usuario
      try {
        const updatedProfile = await userService.updateProfile({ language })
        // Actualizar el usuario en el contexto
        updateUser(updatedProfile)
      } catch (error) {
        console.error('Error al guardar idioma:', error)
        // No bloqueamos el flujo si falla guardar el idioma
      }
      toast.success('Configuración guardada exitosamente (modo desarrollo)')
      navigate(ROUTES.DASHBOARD)
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al guardar la configuración')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBack = () => {
    navigate(ROUTES.ONBOARDING.TOPICS)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-primary">Paso 3 de 3</span>
            <span className="text-sm text-gray-500">Configuración</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '100%' }} />
          </div>
        </div>

        <Card>
          <CardHeader>
            <h1 className="text-2xl font-bold text-gray-900">
              ¿Cuándo quieres recibir tu newsletter?
            </h1>
            <p className="text-gray-500 mt-2">
              Personaliza la frecuencia, horario y formato de entrega
            </p>
          </CardHeader>
          <CardBody className="space-y-8">
            {/* Frequency */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Frecuencia
              </label>
              <FrequencySelector frequency={frequency} onChange={setFrequency} />
            </div>

            {/* Days (only for weekly) */}
            {frequency === 'weekly' && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Días de envío
                </label>
                <DaySelector selectedDays={days} onToggle={handleDayToggle} />
                {days.length === 0 && (
                  <p className="mt-2 text-sm text-error">
                    Selecciona al menos un día
                  </p>
                )}
              </div>
            )}

            {/* Time */}
            <div>
              <TimePicker value={time} onChange={setTime} />
            </div>

            {/* News Limit */}
            <div>
              <NewsLimitInput value={newsLimit} onChange={setNewsLimit} />
            </div>

            {/* Template */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Plantilla
              </label>
              <TemplateSelector selected={template} onSelect={setTemplate} />
            </div>

            {/* Language */}
            <div>
              <LanguageSelector
                value={language}
                onChange={setLanguage}
                label="Idioma"
                helperText="El idioma en el que recibirás tu newsletter diario"
              />
            </div>

            <div className="flex justify-between pt-6 border-t border-gray-100">
              <Button variant="ghost" onClick={handleBack}>
                ← Anterior
              </Button>
              <Button variant="primary" onClick={handleFinish} loading={isSubmitting}>
                Finalizar
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

