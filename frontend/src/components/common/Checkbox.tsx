import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { Check } from 'lucide-react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <label className={`flex items-center gap-3 cursor-pointer ${className}`}>
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            className="sr-only peer"
            {...props}
          />
          <div
            className={`
              w-5 h-5 rounded border-2 border-gray-100
              peer-checked:bg-primary peer-checked:border-primary
              peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2
              transition-all duration-200
              flex items-center justify-center
            `}
          >
            {props.checked && (
              <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
            )}
          </div>
        </div>
        {label && (
          <span className="text-base text-gray-900 select-none">{label}</span>
        )}
      </label>
    )
  }
)

Checkbox.displayName = 'Checkbox'

