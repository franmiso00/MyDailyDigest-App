import { Input } from '../common/Input'

interface NewsLimitInputProps {
  value: number
  onChange: (limit: number) => void
  min?: number
  max?: number
}

export const NewsLimitInput = ({
  value,
  onChange,
  min = 5,
  max = 15,
}: NewsLimitInputProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseInt(e.target.value, 10)
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      onChange(numValue)
    } else if (e.target.value === '') {
      onChange(min)
    }
  }

  return (
    <div>
      <Input
        label="Límite de noticias"
        type="number"
        value={value}
        onChange={handleChange}
        min={min}
        max={max}
        className="w-32"
      />
      <p className="mt-2 text-sm text-gray-500">
        Entre {min} y {max} noticias por envío
      </p>
    </div>
  )
}

