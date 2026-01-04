import { Checkbox } from '../common'
import type { SourceCatalog } from '../../services/sources.service'

interface SourceListItemProps {
  source: SourceCatalog
  selected: boolean
  onToggle: () => void
  disabled?: boolean
}

export const SourceListItem = ({
  source,
  selected,
  onToggle,
  disabled = false,
}: SourceListItemProps) => {
  return (
    <div
      className={`
        flex items-center gap-4 p-4 rounded-lg border transition-all cursor-pointer
        ${
          selected
            ? 'bg-primary/5 border-primary/20'
            : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      onClick={() => !disabled && onToggle()}
    >
      <Checkbox checked={selected} onChange={() => {}} disabled={disabled} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-gray-900">{source.name}</h3>
          {source.category && (
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
              {source.category}
            </span>
          )}
        </div>
        {source.description && (
          <p className="text-sm text-gray-500 line-clamp-1">{source.description}</p>
        )}
      </div>
    </div>
  )
}

