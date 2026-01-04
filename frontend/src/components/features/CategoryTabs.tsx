import { useMemo } from 'react'

interface CategoryTabsProps {
  categories: Array<{ id: string; name: string; count: number }>
  activeCategory: string | null // null = "Todas" seleccionada
  onCategoryChange: (categoryId: string | null) => void
  totalCount?: number // Total para mostrar en tab "Todas"
}

export const CategoryTabs = ({
  categories,
  activeCategory,
  onCategoryChange,
  totalCount,
}: CategoryTabsProps) => {
  // Calcular total si no se proporciona
  const calculatedTotal = useMemo(() => {
    if (totalCount !== undefined) return totalCount
    return categories.reduce((sum, cat) => sum + cat.count, 0)
  }, [categories, totalCount])

  return (
    <div className="border-b border-gray-200">
      <div className="flex gap-1 overflow-x-auto scrollbar-hide -mb-px">
        {/* Tab "Todas" siempre visible como primera */}
        <button
          onClick={() => onCategoryChange(null)}
          className={`
            px-4 py-3 text-sm font-medium whitespace-nowrap
            border-b-2 transition-colors
            ${
              activeCategory === null
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
            }
          `}
        >
          Todas
          {calculatedTotal > 0 && (
            <span className="ml-2 text-xs text-gray-500">({calculatedTotal})</span>
          )}
        </button>

        {/* Tabs de categorías */}
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={`
              px-4 py-3 text-sm font-medium whitespace-nowrap
              border-b-2 transition-colors
              ${
                activeCategory === category.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
              }
            `}
          >
            {category.name}
            {category.count > 0 && (
              <span className="ml-2 text-xs text-gray-500">({category.count})</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

