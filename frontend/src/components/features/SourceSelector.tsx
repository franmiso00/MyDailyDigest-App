import { useState, useMemo } from 'react'
import { Search, X } from 'lucide-react'
import { Input, Card } from '../common'
import { SourceCard } from './SourceCard'
import { CustomSourceInput } from './CustomSourceInput'
import type { Source, SourceCatalog } from '../../services/sources.service'

interface SourceSelectorProps {
  selectedSources: Source[]
  onSourcesChange: (sources: Source[]) => void
  catalog?: SourceCatalog[]
  maxSources?: number
}

export const SourceSelector = ({
  selectedSources,
  onSourcesChange,
  catalog = [],
  maxSources = 3,
}: SourceSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredCatalog = useMemo(() => {
    if (!searchQuery.trim()) return catalog
    const query = searchQuery.toLowerCase()
    return catalog.filter(
      (source) =>
        source.name.toLowerCase().includes(query) ||
        source.description?.toLowerCase().includes(query)
    )
  }, [catalog, searchQuery])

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
  }

  const handleRemoveSource = (sourceId: string) => {
    onSourcesChange(selectedSources.filter((s) => s.id !== sourceId))
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
        <Input
          type="text"
          placeholder="Buscar medios..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-11"
        />
      </div>

      {/* Catalog Sources */}
      {filteredCatalog.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Medios Predefinidos</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCatalog.map((source) => (
              <SourceCard
                key={source.id}
                source={{
                  id: source.id,
                  name: source.name,
                  url: source.url,
                  description: source.description,
                  logo: source.logo,
                }}
                selected={isSourceSelected(source.id)}
                onToggle={() => handleToggleSource(source)}
                disabled={!isSourceSelected(source.id) && selectedSources.length >= maxSources}
              />
            ))}
          </div>
        </div>
      )}

      {/* Custom RSS Input */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          O añade tu propia fuente RSS
        </h3>
        <CustomSourceInput
          onAdd={handleAddCustom}
          disabled={selectedSources.length >= maxSources}
        />
      </div>

      {/* Selected Sources */}
      {selectedSources.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Tus fuentes seleccionadas ({selectedSources.length}/{maxSources})
          </h3>
          <div className="space-y-2">
            {selectedSources.map((source) => (
              <Card key={source.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {source.logo && (
                    <img
                      src={source.logo}
                      alt={source.name}
                      className="w-8 h-8 rounded object-cover"
                    />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{source.name}</p>
                    {source.isCustom && (
                      <p className="text-xs text-gray-500">Fuente personalizada</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveSource(source.id)}
                  className="p-2 text-gray-500 hover:text-error hover:bg-gray-50 rounded-lg transition-colors"
                  aria-label="Eliminar fuente"
                >
                  <X className="h-5 w-5" />
                </button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

