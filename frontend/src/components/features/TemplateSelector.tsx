import { Card } from '../common/Card'
import { Check } from 'lucide-react'

export type TemplateType = 'minimalist' | 'magazine' | 'ai-summary'

interface Template {
  id: TemplateType
  name: string
  description: string
}

const templates: Template[] = [
  {
    id: 'minimalist',
    name: 'Minimalista',
    description: 'Diseño limpio y simple, perfecto para lectura rápida',
  },
  {
    id: 'magazine',
    name: 'Magazine',
    description: 'Estilo revista con imágenes destacadas y secciones',
  },
  {
    id: 'ai-summary',
    name: 'Resumen IA',
    description: 'Resúmenes generados por IA de cada noticia (Pro)',
  },
]

interface TemplateSelectorProps {
  selected: TemplateType
  onSelect: (template: TemplateType) => void
}

export const TemplateSelector = ({ selected, onSelect }: TemplateSelectorProps) => {
  return (
    <div className="grid sm:grid-cols-3 gap-4">
      {templates.map((template) => {
        const isSelected = selected === template.id
        const isPro = template.id === 'ai-summary'

        return (
          <Card
            key={template.id}
            hover
            onClick={() => onSelect(template.id)}
            className={`cursor-pointer relative ${isSelected ? 'ring-2 ring-primary' : ''}`}
          >
            {isPro && (
              <div className="absolute top-2 right-2 bg-primary text-white text-xs font-semibold px-2 py-1 rounded">
                PRO
              </div>
            )}
            <div className="flex items-start gap-3">
              <div
                className={`
                  w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0
                  ${isSelected ? 'bg-primary' : 'bg-gray-100'}
                `}
              >
                {isSelected && <Check className="h-6 w-6 text-white" />}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
                <p className="text-sm text-gray-500">{template.description}</p>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

