import { useState, useMemo, useEffect } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { SearchBar } from './SearchBar'
import { CategoryTabs } from './CategoryTabs'
import { SelectedChips } from './SelectedChips'
import { TopicListItem } from './TopicListItem'
import { Suggestions } from './Suggestions'
import { topicsService, type Topic } from '../../services/topics.service'
import { Button } from '../common'
import { Spinner } from '../common'

interface TopicSelectorProps {
  selectedTopics: string[] // Array de slugs
  onTopicsChange: (topics: string[]) => void
}

const ITEMS_PER_PAGE = 15

export const TopicSelector = ({ selectedTopics, onTopicsChange }: TopicSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [allTopics, setAllTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE)

  const debouncedSearch = useDebounce(searchQuery, 300)

  // Cargar tópicos del servicio
  useEffect(() => {
    const loadTopics = async () => {
      try {
        const topics = await topicsService.getTopics()
        setAllTopics(topics)
      } catch (error) {
        console.error('Error loading topics:', error)
      } finally {
        setLoading(false)
      }
    }
    loadTopics()
  }, [])

  // Filtrar por búsqueda
  const filteredBySearch = useMemo(() => {
    if (!debouncedSearch.trim()) return allTopics
    const query = debouncedSearch.toLowerCase()
    return allTopics.filter(
      (topic) =>
        topic.name.toLowerCase().includes(query) ||
        topic.category.toLowerCase().includes(query) ||
        topic.slug.toLowerCase().includes(query)
    )
  }, [allTopics, debouncedSearch])

  // Filtrar por categoría
  const filteredTopics = useMemo(() => {
    let result = filteredBySearch
    if (activeCategory !== null) {
      result = result.filter((topic) => topic.category === activeCategory)
    }
    return result
  }, [filteredBySearch, activeCategory])

  // Calcular contadores por categoría
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredBySearch.forEach((topic) => {
      counts[topic.category] = (counts[topic.category] || 0) + 1
    })
    return counts
  }, [filteredBySearch])

  // Obtener categorías únicas con contadores
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(allTopics.map((t) => t.category).filter(Boolean))]
    return uniqueCategories.map((cat) => ({
      id: cat,
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      count: categoryCounts[cat] || 0,
    }))
  }, [allTopics, categoryCounts])

  const totalCount = filteredBySearch.length
  const visibleTopics = filteredTopics.slice(0, visibleCount)
  const hasMore = filteredTopics.length > visibleCount

  const handleTopicToggle = (topicSlug: string) => {
    if (selectedTopics.includes(topicSlug)) {
      onTopicsChange(selectedTopics.filter((slug) => slug !== topicSlug))
    } else {
      onTopicsChange([...selectedTopics, topicSlug])
    }
  }

  const handleRemoveTopic = (topicSlug: string) => {
    onTopicsChange(selectedTopics.filter((slug) => slug !== topicSlug))
  }

  const handleClearAll = () => {
    onTopicsChange([])
  }

  // Obtener nombres de tópicos seleccionados
  const selectedChips = useMemo(() => {
    return selectedTopics
      .map((slug) => {
        const topic = allTopics.find((t) => t.slug === slug)
        return topic ? { id: slug, name: topic.name } : null
      })
      .filter((chip): chip is { id: string; name: string } => chip !== null)
  }, [selectedTopics, allTopics])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* SearchBar */}
      <SearchBar
        placeholder="Buscar tópicos..."
        value={searchQuery}
        onChange={setSearchQuery}
        onClear={() => setSearchQuery('')}
      />

      {/* SelectedChips */}
      <SelectedChips
        items={selectedChips}
        onRemove={handleRemoveTopic}
        onClearAll={handleClearAll}
      />

      {/* CategoryTabs */}
      <CategoryTabs
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        totalCount={totalCount}
      />

      {/* Results count */}
      {filteredTopics.length > 0 && (
        <p className="text-sm text-gray-500">
          Mostrando {Math.min(visibleCount, filteredTopics.length)} de {filteredTopics.length}{' '}
          tópico{filteredTopics.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* TopicList */}
      <div className="space-y-2">
        {visibleTopics.length > 0 ? (
          visibleTopics.map((topic) => (
            <TopicListItem
              key={topic.id}
              topic={topic}
              selected={selectedTopics.includes(topic.slug)}
              onToggle={() => handleTopicToggle(topic.slug)}
              sourceCount={topic.sourceCount}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            <p>No se encontraron tópicos con los filtros seleccionados.</p>
          </div>
        )}
      </div>

      {/* Load More */}
      {hasMore && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setVisibleCount(visibleCount + ITEMS_PER_PAGE)}
          >
            Cargar más ({filteredTopics.length - visibleCount} restantes)
          </Button>
        </div>
      )}

      {/* Suggestions */}
      {selectedTopics.length > 0 && (
        <Suggestions
          type="topics"
          selectedIds={selectedTopics}
          onAdd={(slug) => handleTopicToggle(slug)}
        />
      )}
    </div>
  )
}
