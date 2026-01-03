import { useState, useEffect } from 'react'
import { FrequencySelector } from '../../components/features/FrequencySelector'
import { DaySelector } from '../../components/features/DaySelector'
import { TimePicker } from '../../components/features/TimePicker'
import { NewsLimitInput } from '../../components/features/NewsLimitInput'
import type { TemplateType } from '../../components/features/TemplateSelector'
import { TemplateSelector } from '../../components/features/TemplateSelector'
import { Button } from '../../components/common'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export const SettingsDelivery = () => {
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('weekly')
  const [days, setDays] = useState<number[]>([])
  const [time, setTime] = useState('08:00')
  const [newsLimit, setNewsLimit] = useState(10)
  const [template, setTemplate] = useState<TemplateType>('minimalist')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadConfig = async () => {
      // TEMPORAL: Datos mock para desarrollo
      try {
        // const config = await deliveryService.getConfig()
        // setFrequency(config.frequency)
        // setDays(config.days || [])
        // setTime(config.time)
        // setNewsLimit(config.newsLimit)
        // setTemplate(config.template as TemplateType)
        
        // Datos mock
        setFrequency('weekly')
        setDays([1, 3, 5])
        setTime('08:00')
        setNewsLimit(10)
        setTemplate('minimalist')
      } catch (error) {
        toast.error('Error al cargar la configuración')
      } finally {
        setLoading(false)
      }
    }
    loadConfig()
  }, [])

  const handleDayToggle = (day: number) => {
    if (days.includes(day)) {
      setDays(days.filter((d) => d !== day))
    } else {
      setDays([...days, day].sort())
    }
  }

  const handleSave = async () => {
    if (frequency === 'weekly' && days.length === 0) {
      toast.error('Selecciona al menos un día para envío semanal')
      return
    }

    setSaving(true)
    try {
      // TEMPORAL: Guardado mock para desarrollo
      // await deliveryService.updateConfig({
      //   frequency,
      //   days: frequency === 'weekly' ? days : undefined,
      //   time,
      //   newsLimit,
      //   template,
      // })
      toast.success('Configuración guardada (modo desarrollo)')
    } catch (error) {
      toast.error('Error al guardar la configuración')
    } finally {
      setSaving(false)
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
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Entrega</h2>
      <div className="space-y-8">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            Frecuencia
          </label>
          <FrequencySelector frequency={frequency} onChange={setFrequency} />
        </div>

        {frequency === 'weekly' && (
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Días de envío
            </label>
            <DaySelector selectedDays={days} onToggle={handleDayToggle} />
          </div>
        )}

        <TimePicker value={time} onChange={setTime} />

        <NewsLimitInput value={newsLimit} onChange={setNewsLimit} />

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-3">
            Plantilla
          </label>
          <TemplateSelector selected={template} onSelect={setTemplate} />
        </div>

        <Button variant="primary" onClick={handleSave} loading={saving}>
          Guardar configuración
        </Button>
      </div>
    </div>
  )
}

