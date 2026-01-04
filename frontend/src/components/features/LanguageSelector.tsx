import { AlertCircle } from 'lucide-react'

export type LanguageCode = 'es' | 'en' | 'fr' | 'de' | 'it' | 'pt' | 'ca' | 'eu' | 'gl'

interface Language {
  code: LanguageCode
  name: string
  nativeName: string
}

const languages: Language[] = [
  { code: 'es', name: 'Español', nativeName: 'Español' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'fr', name: 'Français', nativeName: 'Français' },
  { code: 'de', name: 'Deutsch', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italiano', nativeName: 'Italiano' },
  { code: 'pt', name: 'Português', nativeName: 'Português' },
  { code: 'ca', name: 'Català', nativeName: 'Català' },
  { code: 'eu', name: 'Euskera', nativeName: 'Euskera' },
  { code: 'gl', name: 'Galego', nativeName: 'Galego' },
]

interface LanguageSelectorProps {
  value: LanguageCode
  onChange: (language: LanguageCode) => void
  label?: string
  error?: string
  helperText?: string
  className?: string
}

export const LanguageSelector = ({
  value,
  onChange,
  label,
  error,
  helperText,
  className = '',
}: LanguageSelectorProps) => {
  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as LanguageCode)}
          className={`
            w-full px-4 py-3 text-base
            bg-white border rounded-lg
            focus:outline-none focus:ring-2 focus:ring-offset-0
            transition-all duration-200
            appearance-none
            cursor-pointer
            ${error
              ? 'border-error focus:ring-error focus:border-error'
              : 'border-gray-100 focus:ring-primary focus:border-primary'
            }
          `}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
        {error && (
          <AlertCircle className="absolute right-10 top-1/2 -translate-y-1/2 h-5 w-5 text-error" />
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-error flex items-center gap-1">
          <AlertCircle className="h-4 w-4" />
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-2 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}

