import type { ComponentPropsWithRef } from 'react'
import './Button.css'

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children'> & {
  /**
   * Variante (`Variant` en Figma). `primary`: la acción principal, una por vista.
   * `secondary`: acciones alternativas al lado de la principal.
   */
  variant?: 'primary' | 'secondary'
  /** Texto del button (`Label` en Figma). Un verbo que dice qué pasa al pulsar: «Continuar». */
  label: string
  /**
   * Texto oculto que amplía el nombre accesible cuando el label no basta,
   * por ejemplo con varios buttons iguales en una lista: «con la reserva».
   * Se lee detrás del label («Continuar con la reserva») y no se ve.
   */
  hiddenText?: string
}

/**
 * Lanza una acción. Primary, para la acción principal de la vista; Secondary, para
 * acciones alternativas. Si lleva a otra página, usa un enlace.
 */
export const Button = ({
  variant = 'primary',
  label,
  hiddenText,
  type = 'button',
  className,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={['btn', `btn--${variant}`, className].filter(Boolean).join(' ')}
    {...props}
  >
    {label}
    {hiddenText && <span className="btn__hidden-text"> {hiddenText}</span>}
  </button>
)
