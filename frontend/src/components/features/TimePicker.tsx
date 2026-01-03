import { Input } from '../common/Input'

interface TimePickerProps {
  value: string // HH:MM format
  onChange: (time: string) => void
  label?: string
  error?: string
}

export const TimePicker = ({ value, onChange, label = 'Hora de envío', error }: TimePickerProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '')
    let formatted = input

    if (input.length >= 2) {
      formatted = input.slice(0, 2) + ':' + input.slice(2, 4)
    }

    if (formatted.length === 5) {
      const [hours, minutes] = formatted.split(':')
      const hour = parseInt(hours, 10)
      const minute = parseInt(minutes, 10)

      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        onChange(formatted)
      }
    } else if (formatted.length < 5) {
      onChange(formatted)
    }
  }

  return (
    <Input
      label={label}
      type="text"
      placeholder="08:00"
      value={value}
      onChange={handleChange}
      maxLength={5}
      error={error}
      className="font-mono"
    />
  )
}

