import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'

interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className = '', ...props }, ref) => {
    return (
      <label className={`flex items-center gap-3 cursor-pointer ${className}`}>
        <div className="relative">
          <input
            ref={ref}
            type="radio"
            className="sr-only peer"
            {...props}
          />
          <div
            className={`
              w-5 h-5 rounded-full border-2 border-gray-100
              peer-checked:border-primary
              peer-focus:ring-2 peer-focus:ring-primary peer-focus:ring-offset-2
              transition-all duration-200
              flex items-center justify-center
            `}
          >
            {props.checked && (
              <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            )}
          </div>
        </div>
        <span className="text-base text-gray-900 select-none">{label}</span>
      </label>
    )
  }
)

Radio.displayName = 'Radio'

