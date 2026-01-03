import { useState, useEffect } from 'react'
import { SourceSelector } from '../../components/features/SourceSelector'
import type { Source, SourceCatalog } from '../../services/sources.service'
import { Spinner } from '../../components/common'
import toast from 'react-hot-toast'

export const SettingsSources = () => {
  const [sources, setSources] = useState<Source[]>([])
  const [catalog, setCatalog] = useState<SourceCatalog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      // TEMPORAL: Datos mock para desarrollo sin backend
      try {
        // const [sourcesData, catalogData] = await Promise.all([
        //   sourcesService.getUserSources(),
        //   sourcesService.getCatalog(),
        // ])
        
        const mockSources: Source[] = [
          { id: '1', name: 'El País', url: 'https://elpais.com/rss', description: 'Noticias de España' },
          { id: '2', name: 'BBC News', url: 'https://bbc.com/rss', description: 'Noticias internacionales' },
        ]
        const mockCatalog: SourceCatalog[] = [
          { id: 'elpais', name: 'El País', description: 'Noticias de España e internacionales', url: 'https://elpais.com/rss', category: 'General' },
          { id: 'bbc', name: 'BBC News', description: 'Noticias internacionales', url: 'https://bbc.com/rss', category: 'General' },
          { id: 'techcrunch', name: 'TechCrunch', description: 'Tecnología y startups', url: 'https://techcrunch.com/rss', category: 'Tecnología' },
        ]
        
        setSources(mockSources)
        setCatalog(mockCatalog)
      } catch (error) {
        toast.error('Error al cargar las fuentes')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleSourcesChange = async (newSources: Source[]) => {
    // TEMPORAL: Guardado mock para desarrollo
    try {
      // Remove sources that are no longer selected
      // const removedSources = sources.filter(
      //   (s) => !newSources.find((ns) => ns.id === s.id)
      // )
      // for (const source of removedSources) {
      //   await sourcesService.removeSource(source.id)
      // }

      // Add new sources
      // for (const source of newSources) {
      //   if (!sources.find((s) => s.id === source.id)) {
      //     await sourcesService.addSource({
      //       url: source.url,
      //       name: source.name,
      //     })
      //   }
      // }

      setSources(newSources)
      toast.success('Fuentes actualizadas (modo desarrollo)')
    } catch (error) {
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

