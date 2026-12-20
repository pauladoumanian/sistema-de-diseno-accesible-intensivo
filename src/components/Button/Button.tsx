import type { ComponentPropsWithRef } from 'react'
import './Button.css'

export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children'> & {
  /**
   * Variante (`Variant` en Figma). `primary`: la acción principal, una por vista.
   * `secondary`: acciones alternativas al lado de la principal.
   */
  variant?: 'primary' | 'secondary'
  /**
   * Tamaño (`Size` en Figma). `large`: 48 px de alto, el de por defecto. `medium`: 40 px.
   * `small`: 32 px, con el texto en body/sm-strong. Medium y Small amplían su área táctil
   * hasta 44 × 44 px sin cambiar lo que se ve.
   */
  size?: 'large' | 'medium' | 'small'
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
 * acciones alternativas. Tres tamaños: Large, Medium y Small. Si lleva a otra página,
 * usa un enlace.
 */
export const Button = ({
  variant = 'primary',
  size = 'large',
  label,
  hiddenText,
  type = 'button',
  className,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={['btn', `btn--${variant}`, size !== 'large' && `btn--${size}`, className].filter(Boolean).join(' ')}
    {...props}
  >
    {label}
    {hiddenText && <span className="btn__hidden-text"> {hiddenText}</span>}
  </button>
)
