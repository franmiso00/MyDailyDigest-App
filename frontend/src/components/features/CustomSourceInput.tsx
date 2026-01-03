import { useState } from 'react'
import { Button, Input } from '../common'
import { Plus, Loader2 } from 'lucide-react'
import { sourcesService } from '../../services/sources.service'
import toast from 'react-hot-toast'

interface CustomSourceInputProps {
  onAdd: (source: { url: string; name: string }) => void
  disabled?: boolean
}

export const CustomSourceInput = ({ onAdd, disabled }: CustomSourceInputProps) => {
  const [url, setUrl] = useState('')
  const [validating, setValidating] = useState(false)

  const handleAdd = async () => {
    if (!url.trim()) {
      toast.error('Por favor ingresa una URL')
      return
    }

    setValidating(true)
    try {
      const validation = await sourcesService.validateRSS(url)
      if (validation.valid) {
        onAdd({
          url: url.trim(),
          name: validation.title || new URL(url).hostname,
        })
        setUrl('')
        toast.success('Fuente añadida correctamente')
      } else {
        toast.error('La URL RSS no es válida')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al validar la URL RSS')
    } finally {
      setValidating(false)
    }
  }

  return (
    <div className="space-y-2">
      <Input
        type="url"
        placeholder="https://example.com/rss"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        disabled={disabled || validating}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleAdd()
          }
        }}
      />
      <Button
        variant="outline"
        size="sm"
        onClick={handleAdd}
        disabled={disabled || validating || !url.trim()}
        className="w-full sm:w-auto"
      >
        {validating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Validando...
          </>
        ) : (
          <>
            <Plus className="mr-2 h-4 w-4" />
            Añadir fuente
          </>
        )}
      </Button>
    </div>
  )
}

