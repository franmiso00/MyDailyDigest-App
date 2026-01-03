import { getDayAbbreviation } from '../../utils/formatters'

interface DaySelectorProps {
  selectedDays: number[]
  onToggle: (day: number) => void
  disabled?: boolean
}

export const DaySelector = ({ selectedDays, onToggle, disabled }: DaySelectorProps) => {
  const days = [0, 1, 2, 3, 4, 5, 6] // Sunday to Saturday

  return (
    <div className="flex gap-2 flex-wrap">
      {days.map((day) => {
        const isSelected = selectedDays.includes(day)
        return (
          <button
            key={day}
            type="button"
            onClick={() => !disabled && onToggle(day)}
            disabled={disabled}
            className={`
              w-12 h-12 rounded-lg font-semibold text-sm
              transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${isSelected
                ? 'bg-primary text-white'
                : 'bg-white border-2 border-gray-100 text-gray-900 hover:border-primary hover:text-primary'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
            aria-label={`Día ${getDayAbbreviation(day)}`}
          >
            {getDayAbbreviation(day)}
          </button>
        )
      })}
    </div>
  )
}

