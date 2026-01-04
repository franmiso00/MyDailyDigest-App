import { useState, useEffect } from 'react'
import { Sparkles } from 'lucide-react'
import { sourcesService } from '../../services/sources.service'
import { topicsService } from '../../services/topics.service'
import type { SourceCatalog } from '../../services/sources.service'
import type { Topic } from '../../services/topics.service'

interface SuggestionsProps {
  type: 'sources' | 'topics'
  selectedIds: string[]
  onAdd: (id: string) => void
}

export const Suggestions = ({ type, selectedIds, onAdd }: SuggestionsProps) => {
  const [suggestions, setSuggestions] = useState<SourceCatalog[] | Topic[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedIds.length === 0) {
      setSuggestions([])
      return
    }

    const fetchSuggestions = async () => {
      setLoading(true)
      try {
        if (type === 'sources') {
          const response = await sourcesService.getSuggestions(selectedIds)
          setSuggestions(response)
        } else {
          // Para tópicos, selectedIds son slugs
          const response = await topicsService.getSuggestions(selectedIds)
          setSuggestions(response)
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error)
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    }

    fetchSuggestions()
  }, [type, selectedIds])

  if (selectedIds.length === 0 || suggestions.length === 0) {
    return null
  }

  return (
    <div className="mt-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4 text-primary" />
        <h4 className="text-sm font-semibold text-primary">
          Sugerencias basadas en tus selecciones:
        </h4>
      </div>
      <div className="flex flex-wrap gap-2">
        {loading ? (
          <span className="text-sm text-gray-500">Cargando sugerencias...</span>
        ) : (
          suggestions.map((suggestion) => {
            const id = type === 'sources' ? suggestion.id : (suggestion as Topic).slug
            return (
              <button
                key={suggestion.id}
                onClick={() => onAdd(id)}
                className="px-3 py-1.5 text-sm font-medium text-primary bg-white border border-primary/20 rounded-full hover:bg-primary/10 transition-colors"
              >
                + {suggestion.name}
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

