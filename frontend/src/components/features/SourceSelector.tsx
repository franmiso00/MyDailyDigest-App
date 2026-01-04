import { useState, useMemo } from 'react'
import { useDebounce } from '../../hooks/useDebounce'
import { SearchBar } from './SearchBar'
import { CategoryTabs } from './CategoryTabs'
import { SelectedChips } from './SelectedChips'
import { SourceListItem } from './SourceListItem'
import { Suggestions } from './Suggestions'
import { CustomSourceInput } from './CustomSourceInput'
import { Button } from '../common'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { Source, SourceCatalog } from '../../services/sources.service'

interface SourceSelectorProps {
  selectedSources: Source[]
  onSourcesChange: (sources: Source[]) => void
  catalog?: SourceCatalog[]
  maxSources?: number
}

const ITEMS_PER_PAGE = 15

export const SourceSelector = ({
  selectedSources,
  onSourcesChange,
  catalog = [],
  maxSources = 3,
}: SourceSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE)

  const debouncedSearch = useDebounce(searchQuery, 300)

  // Filtrar por búsqueda
  const filteredBySearch = useMemo(() => {
    if (!debouncedSearch.trim()) return catalog
    const query = debouncedSearch.toLowerCase()
    return catalog.filter(
      (source) =>
        source.name.toLowerCase().includes(query) ||
        source.description?.toLowerCase().includes(query)
    )
  }, [catalog, debouncedSearch])

  // Filtrar por categoría
  const filteredSources = useMemo(() => {
    let result = filteredBySearch
    if (activeCategory !== null) {
      result = result.filter((source) => source.category === activeCategory)
    }
    return result
  }, [filteredBySearch, activeCategory])

  // Calcular contadores por categoría
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    filteredBySearch.forEach((source) => {
      counts[source.category || 'other'] = (counts[source.category || 'other'] || 0) + 1
    })
    return counts
  }, [filteredBySearch])

  // Obtener categorías únicas con contadores
  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(catalog.map((s) => s.category).filter(Boolean))]
    return uniqueCategories.map((cat) => ({
      id: cat,
      name: cat.charAt(0).toUpperCase() + cat.slice(1),
      count: categoryCounts[cat] || 0,
    }))
  }, [catalog, categoryCounts])

  const totalCount = filteredBySearch.length
  const visibleSources = filteredSources.slice(0, visibleCount)
  const hasMore = filteredSources.length > visibleCount

  const isSourceSelected = (sourceId: string) => {
    return selectedSources.some((s) => s.id === sourceId)
  }

  const handleToggleSource = (source: SourceCatalog) => {
    const isSelected = isSourceSelected(source.id)
    if (isSelected) {
      onSourcesChange(selectedSources.filter((s) => s.id !== source.id))
    } else {
      if (selectedSources.length >= maxSources) {
        return
      }
      onSourcesChange([
        ...selectedSources,
        {
          id: source.id,
          name: source.name,
          url: source.url,
          description: source.description,
          logo: source.logo,
        },
      ])
    }
  }

  const handleAddCustom = (customSource: { url: string; name: string }) => {
    if (selectedSources.length >= maxSources) {
      return
    }
    const newSource: Source = {
      id: `custom-${Date.now()}`,
      name: customSource.name,
      url: customSource.url,
      isCustom: true,
    }
    onSourcesChange([...selectedSources, newSource])
    setShowCustomInput(false)
  }

  const handleRemoveSource = (sourceId: string) => {
    onSourcesChange(selectedSources.filter((s) => s.id !== sourceId))
  }

  const handleClearAll = () => {
    onSourcesChange([])
  }

  const selectedChips = selectedSources.map((s) => ({ id: s.id, name: s.name }))
  const selectedIds = selectedSources.map((s) => s.id)

  return (
    <div className="space-y-6">
      {/* SearchBar */}
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <SearchBar
            placeholder="Buscar fuentes..."
            value={searchQuery}
            onChange={setSearchQuery}
            onClear={() => setSearchQuery('')}
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowCustomInput(!showCustomInput)}
        >
          {showCustomInput ? 'Cancelar' : '+ RSS'}
        </Button>
      </div>

      {/* Custom Source Input (colapsable) */}
      {showCustomInput && (
        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <CustomSourceInput
            onAdd={handleAddCustom}
            disabled={selectedSources.length >= maxSources}
          />
        </div>
      )}

      {/* SelectedChips */}
      <SelectedChips
        items={selectedChips}
        onRemove={handleRemoveSource}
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
      {filteredSources.length > 0 && (
        <p className="text-sm text-gray-500">
          Mostrando {Math.min(visibleCount, filteredSources.length)} de {filteredSources.length}{' '}
          fuente{filteredSources.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* SourceList */}
      <div className="space-y-2">
        {visibleSources.length > 0 ? (
          visibleSources.map((source) => (
            <SourceListItem
              key={source.id}
              source={source}
              selected={isSourceSelected(source.id)}
              onToggle={() => handleToggleSource(source)}
              disabled={!isSourceSelected(source.id) && selectedSources.length >= maxSources}
            />
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            <p>No se encontraron fuentes con los filtros seleccionados.</p>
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
            Cargar más ({filteredSources.length - visibleCount} restantes)
          </Button>
        </div>
      )}

      {/* Suggestions */}
      {selectedIds.length > 0 && (
        <Suggestions
          type="sources"
          selectedIds={selectedIds}
          onAdd={(id) => {
            const source = catalog.find((s) => s.id === id)
            if (source) handleToggleSource(source)
          }}
        />
      )}
    </div>
  )
}
