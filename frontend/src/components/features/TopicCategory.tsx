import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { TopicCheckbox } from './TopicCheckbox'
import type { TopicCategory as TopicCategoryType } from '../../constants/topics'

interface TopicCategoryProps {
  category: TopicCategoryType
  selectedTopics: string[]
  onTopicToggle: (topicId: string) => void
  searchQuery?: string
}

export const TopicCategory = ({
  category,
  selectedTopics,
  onTopicToggle,
  searchQuery = '',
}: TopicCategoryProps) => {
  const [isExpanded, setIsExpanded] = useState(true)

  const selectedCount = category.children.filter((child) =>
    selectedTopics.includes(child.id)
  ).length

  const filteredChildren = searchQuery
    ? category.children.filter((child) =>
        child.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : category.children

  if (searchQuery && filteredChildren.length === 0) {
    return null
  }

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          {isExpanded ? (
            <ChevronDown className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronRight className="h-5 w-5 text-gray-500" />
          )}
          <span className="font-semibold text-gray-900">{category.name}</span>
          {selectedCount > 0 && (
            <span className="text-sm text-primary font-medium">
              ({selectedCount} seleccionados)
            </span>
          )}
        </div>
      </button>
      {isExpanded && (
        <div className="p-4 space-y-2">
          {filteredChildren.map((child) => (
            <TopicCheckbox
              key={child.id}
              topicId={child.id}
              topicName={child.name}
              selected={selectedTopics.includes(child.id)}
              onToggle={onTopicToggle}
            />
          ))}
        </div>
      )}
    </div>
  )
}

