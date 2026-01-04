import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '../common'

interface SearchBarProps {
  placeholder: string
  value: string
  onChange: (value: string) => void
  onClear?: () => void
  autoFocus?: boolean
}

export const SearchBar = ({
  placeholder,
  value,
  onChange,
  onClear,
  autoFocus = false,
}: SearchBarProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Keyboard shortcut: "/" para focus
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && e.target !== inputRef.current) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    if (autoFocus) {
      inputRef.current?.focus()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [autoFocus])

  const handleClear = () => {
    onChange('')
    onClear?.()
    inputRef.current?.focus()
  }

  return (
    <div className="relative">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 pointer-events-none" />
      <Input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-11 pr-11"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            handleClear()
          }
        }}
      />
      {value && (
        <button
          onClick={handleClear}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 rounded transition-colors"
          aria-label="Limpiar búsqueda"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

