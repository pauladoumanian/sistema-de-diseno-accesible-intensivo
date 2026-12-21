import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import './Select.css'

export type SelectProps = Omit<ComponentPropsWithRef<'select'>, 'multiple' | 'size'> & {
  /**
   * Texto que se ve en el campo cuando no hay nada elegido (`Value` en Figma), y nombre accesible:
   * «Añadir menor (de 0 a 17 años)». Es la primera opción, la vacía.
   */
  label: string
  /** Ayuda debajo del campo (`Helper text` en Figma). Se enlaza con aria-describedby. Sin ella, no se ve. */
  helperText?: string
  /** Las opciones: `<option>` y, si hace falta agruparlas, `<optgroup>`. */
  children: ReactNode
}

/**
 * Elige una opción de una lista corta. Es un `<select>` nativo: el navegador da el teclado, la
 * lista y su versión táctil. El campo enseña el label hasta que se elige algo.
 */
export const Select = ({ label, helperText, children, className, id: idProp, value, defaultValue, ...props }: SelectProps) => {
  const autoId = useId()
  const id = idProp ?? autoId
  const helperId = `${id}-helper`
  const controlled = value !== undefined
  return (
    <div className={['select', className].filter(Boolean).join(' ')}>
      <div className="select__field">
        <select
          {...props}
          id={id}
          className="select__control"
          aria-label={label}
          aria-describedby={helperText ? helperId : undefined}
          {...(controlled ? { value } : { defaultValue: defaultValue ?? '' })}
        >
          <option value="">{label}</option>
          {children}
        </select>
        <svg className="select__chevron" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M18.2055 8.85919C18.4904 8.55849 18.9651 8.54566 19.2658 8.83054C19.5434 9.0935 19.5757 9.5182 19.3549 9.81849L19.2945 9.89081L12.5445 17.0158C12.2714 17.304 11.8267 17.3262 11.5272 17.0823L11.4555 17.0158L4.70554 9.89081C4.42066 9.59011 4.43349 9.11541 4.73419 8.83054C5.01176 8.56758 5.43759 8.55828 5.72552 8.79492L5.79447 8.85919L12 15.4095L18.2055 8.85919Z"
            fill="currentColor"
          />
        </svg>
      </div>
      {helperText && (
        <p id={helperId} className="select__helper">
          {helperText}
        </p>
      )}
    </div>
  )
}
