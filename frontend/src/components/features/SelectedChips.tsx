import { X } from 'lucide-react'

interface SelectedChipsProps {
  items: Array<{ id: string; name: string }>
  onRemove: (id: string) => void
  onClearAll?: () => void
  maxVisible?: number
}

export const SelectedChips = ({
  items,
  onRemove,
  onClearAll,
  maxVisible,
}: SelectedChipsProps) => {
  if (items.length === 0) return null

  const visibleItems = maxVisible ? items.slice(0, maxVisible) : items
  const remainingCount = maxVisible ? items.length - maxVisible : 0

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm font-medium text-gray-700">
        Seleccionados ({items.length}):
      </span>
      <div className="flex items-center gap-2 flex-wrap">
        {visibleItems.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium transition-all hover:bg-primary/20"
          >
            {item.name}
            <button
              onClick={() => onRemove(item.id)}
              className="p-0.5 hover:bg-primary/20 rounded-full transition-colors"
              aria-label={`Eliminar ${item.name}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
        {remainingCount > 0 && (
          <span className="text-sm text-gray-500">+{remainingCount} más</span>
        )}
      </div>
      {onClearAll && items.length > 0 && (
        <button
          onClick={onClearAll}
          className="text-sm text-gray-600 hover:text-gray-900 underline transition-colors"
        >
          Limpiar todo
        </button>
      )}
    </div>
  )
}

