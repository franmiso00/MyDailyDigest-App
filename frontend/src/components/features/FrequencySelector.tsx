import { Radio } from '../common/Radio'

interface FrequencySelectorProps {
  frequency: 'daily' | 'weekly'
  onChange: (frequency: 'daily' | 'weekly') => void
}

export const FrequencySelector = ({ frequency, onChange }: FrequencySelectorProps) => {
  return (
    <div className="space-y-3">
      <Radio
        label="Diaria"
        checked={frequency === 'daily'}
        onChange={() => onChange('daily')}
      />
      <Radio
        label="Semanal"
        checked={frequency === 'weekly'}
        onChange={() => onChange('weekly')}
      />
    </div>
  )
}

