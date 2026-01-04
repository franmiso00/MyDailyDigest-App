import { useState, useEffect } from 'react'
import { SourceSelector } from '../../components/features/SourceSelector'
import { sourcesService, type Source, type SourceCatalog } from '../../services/sources.service'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export const SettingsSources = () => {
  const [sources, setSources] = useState<Source[]>([])
  const [catalog, setCatalog] = useState<SourceCatalog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [sourcesResponse, catalogResponse] = await Promise.all([
          sourcesService.getUserSources(),
          sourcesService.getCatalog(),
        ])
        
        setSources(sourcesResponse.sources || [])
        setCatalog(catalogResponse.sources || [])
      } catch (error) {
        console.error('Error loading sources:', error)
        toast.error('Error al cargar las fuentes')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleSourcesChange = async (newSources: Source[]) => {
    try {
      // Remove sources that are no longer selected
      const removedSources = sources.filter(
        (s) => !newSources.find((ns) => ns.id === s.id)
      )
      for (const source of removedSources) {
        await sourcesService.removeSource(source.id)
      }

      // Add new sources
      for (const source of newSources) {
        if (!sources.find((s) => s.id === source.id)) {
          if (source.isCustom) {
            await sourcesService.addSource({
              url: source.url,
              name: source.name,
            })
          } else {
            await sourcesService.addSource({ sourceId: source.id })
          }
        }
      }

      setSources(newSources)
      toast.success('Fuentes actualizadas')
    } catch (error) {
      console.error('Error updating sources:', error)
      toast.error('Error al actualizar las fuentes')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Fuentes</h2>
      <SourceSelector
        selectedSources={sources}
        onSourcesChange={handleSourcesChange}
        catalog={catalog}
        maxSources={10}
      />
    </div>
  )
}

