import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'
import { Input } from '../common'
import { TopicCategory } from './TopicCategory'
import { TOPICS } from '../../constants/topics'

interface TopicSelectorProps {
  selectedTopics: string[]
  onTopicsChange: (topics: string[]) => void
}

export const TopicSelector = ({ selectedTopics, onTopicsChange }: TopicSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')

  const handleTopicToggle = (topicId: string) => {
    if (selectedTopics.includes(topicId)) {
      onTopicsChange(selectedTopics.filter((id) => id !== topicId))
    } else {
      onTopicsChange([...selectedTopics, topicId])
    }
  }

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return TOPICS

    const query = searchQuery.toLowerCase()
    return TOPICS.map((category) => ({
      ...category,
      children: category.children.filter(
        (child) =>
          category.name.toLowerCase().includes(query) ||
          child.name.toLowerCase().includes(query)
      ),
    })).filter((category) => category.children.length > 0)
  }, [searchQuery])

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
        <Input
          type="text"
          placeholder="Buscar tópicos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-11"
        />
      </div>

      {/* Topic Categories */}
      <div className="space-y-4">
        {filteredCategories.map((category) => (
          <TopicCategory
            key={category.id}
            category={category}
            selectedTopics={selectedTopics}
            onTopicToggle={handleTopicToggle}
            searchQuery={searchQuery}
          />
        ))}
      </div>

      {/* Selected Count */}
      {selectedTopics.length > 0 && (
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
          <p className="text-sm font-medium text-primary">
            {selectedTopics.length} tópico{selectedTopics.length !== 1 ? 's' : ''} seleccionado
            {selectedTopics.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  )
}

