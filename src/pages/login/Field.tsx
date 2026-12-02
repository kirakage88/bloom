import type { InputHTMLAttributes } from 'react'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  hint?: string
}

/** Label + round pink input from the Login design. */
export function Field({ id, label, hint, ...input }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-extrabold">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="min-h-[48px] rounded-full border-[3px] border-pink bg-white px-[18px] text-base font-bold text-plum placeholder:text-[#8C6A7C]"
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className="px-2 text-[13px] font-semibold text-wine">
          {hint}
        </p>
      )}
    </div>
  )
}
