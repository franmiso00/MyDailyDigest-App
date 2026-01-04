import { Checkbox } from '../common'

interface Topic {
  id: string
  name: string
  slug: string
  category: string
  parent?: string | null
  sourceCount?: number
}

interface TopicListItemProps {
  topic: Topic
  selected: boolean
  onToggle: () => void
  sourceCount?: number
  popularity?: number
}

export const TopicListItem = ({
  topic,
  selected,
  onToggle,
  sourceCount,
  popularity,
}: TopicListItemProps) => {
  const displaySourceCount = sourceCount ?? topic.sourceCount ?? 0

  return (
    <div
      className={`
        flex items-center gap-4 p-4 rounded-lg border transition-all cursor-pointer
        ${
          selected
            ? 'bg-primary/5 border-primary/20'
            : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50'
        }
      `}
      onClick={onToggle}
    >
      <Checkbox checked={selected} onChange={() => {}} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-gray-900">{topic.name}</h3>
          {topic.category && (
            <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
              {topic.category}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          {displaySourceCount > 0 && (
            <span>{displaySourceCount} fuente{displaySourceCount !== 1 ? 's' : ''}</span>
          )}
          {popularity !== undefined && (
            <div className="flex items-center gap-1">
              <span>Popularidad:</span>
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <div
                    key={star}
                    className={`h-2 w-2 rounded-full ${
                      star <= popularity ? 'bg-primary' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

