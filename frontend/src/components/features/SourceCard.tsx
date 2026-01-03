import type { Source } from '../../services/sources.service'
import { Card } from '../common/Card'
import { Checkbox } from '../common/Checkbox'

interface SourceCardProps {
  source: Source
  selected: boolean
  onToggle: (source: Source) => void
  disabled?: boolean
}

export const SourceCard = ({ source, selected, onToggle, disabled }: SourceCardProps) => {
  return (
    <Card
      hover
      onClick={() => !disabled && onToggle(source)}
      className={`cursor-pointer ${disabled ? 'opacity-50' : ''}`}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {source.logo ? (
            <img
              src={source.logo}
              alt={source.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold text-lg">
                {source.name[0]?.toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">{source.name}</h3>
              {source.description && (
                <p className="text-sm text-gray-500 line-clamp-2">{source.description}</p>
              )}
            </div>
            <Checkbox checked={selected} onChange={() => {}} disabled={disabled} />
          </div>
        </div>
      </div>
    </Card>
  )
}

