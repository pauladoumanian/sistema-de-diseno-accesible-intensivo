import { useEffect, useId, useRef, useState, type ChangeEvent, type ComponentPropsWithRef, type FocusEvent, type KeyboardEvent } from 'react'
import './SpinButton.css'

export type SpinButtonProps = Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step' | 'type' | 'size' | 'children' | 'role'
> & {
  /**
   * Nombre del campo cuando no hay un label visible (aria-label), y base del nombre de los buttons:
   * «Adultos» → «Disminuir Adultos» y «Aumentar Adultos». Si hay un label visible, pásalo también con
   * aria-labelledby y el campo se llamará como él.
   */
  label: string
  /** Valor actual (Value en Figma) cuando lo lleva quien usa el componente. */
  value?: number
  /** Valor inicial cuando lo lleva el propio componente. Por defecto, el mínimo o 0. */
  defaultValue?: number
  /** Se llama con el valor nuevo cada vez que cambia. */
  onValueChange?: (value: number) => void
  /** Mínimo. Con él, − se desactiva al llegar y Home lleva a este valor. */
  min?: number
  /** Máximo. Con él, + se desactiva al llegar y End lleva a este valor. */
  max?: number
  /** Cuánto suman o restan los buttons y Arrow Up / Down. Por defecto, 1. */
  step?: number
  /** Cuánto suman o restan Page Up y Page Down. Por defecto, cinco pasos. */
  largeStep?: number
  /**
   * Valor con su unidad cuando el número solo no se entiende («2 adultos»): aria-valuetext. Es
   * también lo que se anuncia al pulsar − o +. Calcúlalo con el valor actual.
   */
  valueText?: string
  /** Nombre del button de restar. Por defecto, «Disminuir» y el label. */
  decreaseLabel?: string
  /** Nombre del button de sumar. Por defecto, «Aumentar» y el label. */
  increaseLabel?: string
  /**
   * Mensaje de error (Error en Figma), solo para una regla externa que el componente no conoce («Mínimo 1 adulto»: el
   * campo admite 0, pero la reserva no). Pone el campo en aria-invalid y lo enlaza con aria-errormessage. Un número escrito fuera de rango
   * no lo necesita: se corrige al salir del campo.
   */
  error?: string
}

const decimals = (n: number) => (String(n).split('.')[1] ?? '').length
const round = (value: number, ...references: number[]) =>
  Number(value.toFixed(Math.max(...references.map(decimals))))

/** Un número escrito con coma o punto, o null si el texto no es un número. */
const parse = (text: string) => {
  const clean = text.trim().replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(clean) ? Number(clean) : null
}

/**
 * Sube o baja un valor numérico de un paso, sin escribirlo a mano. Úsalo cuando el rango es
 * corto y la persona se mueve pocos pasos desde un valor inicial. El campo es un
 * `role="spinbutton"` (patrón Spinbutton de la APG): se opera con Arrow Up / Down, Home, End
 * y Page Up / Down; los buttons − y + son un atajo para ratón y táctil y no entran en el Tab.
 */
export const SpinButton = ({
  label,
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep,
  valueText,
  decreaseLabel,
  increaseLabel,
  error,
  disabled,
  readOnly,
  className,
  id: idProp,
  onKeyDown,
  onBlur,
  ...props
}: SpinButtonProps) => {
  const autoId = useId()
  const id = idProp ?? autoId
  const errorId = `${id}-error`
  const [inner, setInner] = useState(defaultValue ?? min ?? 0)
  const [draft, setDraft] = useState<string | null>(null)
  // Valor que acaban de dejar los buttons − y +: se anuncia cuando el componente ya lo muestra,
  // con valueText si lo hay («3 adultos»), que quien lo usa calcula con el valor nuevo.
  const [announced, setAnnounced] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const value = valueProp ?? inner
  const bigStep = largeStep ?? step * 5

  useEffect(() => () => clearTimeout(timer.current), [])

  const clamp = (n: number) => round(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n)), n, step)

  const commit = (next: number) => {
    const clamped = clamp(next)
    if (clamped !== value) {
      setInner(clamped)
      onValueChange?.(clamped)
    }
    return clamped
  }

  const move = (delta: number, announce = false) => {
    setDraft(null)
    const next = commit(round(value + delta, value, delta))
    if (announce && next !== value) {
      setAnnounced(next)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAnnounced(null), 2000)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const goTo = (target: number | undefined) => {
      if (target === undefined) return
      event.preventDefault()
      setDraft(null)
      commit(target)
    }
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault()
        return move(step)
      case 'ArrowDown':
        event.preventDefault()
        return move(-step)
      case 'PageUp':
        event.preventDefault()
        return move(bigStep)
      case 'PageDown':
        event.preventDefault()
        return move(-bigStep)
      case 'Home':
        return goTo(min)
      case 'End':
        return goTo(max)
    }
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value
    setDraft(text)
    const typed = parse(text)
    if (typed !== null && typed >= (min ?? -Infinity) && typed <= (max ?? Infinity)) commit(typed)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event)
    if (draft !== null) {
      const typed = parse(draft)
      if (typed !== null) commit(typed)
      setDraft(null)
    }
  }

  const typed = draft === null ? null : parse(draft)
  const outOfRange = typed !== null && (typed < (min ?? -Infinity) || typed > (max ?? Infinity))
  const invalid = Boolean(error) || outOfRange
  const text = draft ?? String(value)
  const atMin = min !== undefined && value <= min
  const atMax = max !== undefined && value >= max
  const labelled = props['aria-labelledby']

  const button = (kind: 'decrease' | 'increase') => {
    const limit = kind === 'decrease' ? atMin : atMax
    const name = kind === 'decrease' ? (decreaseLabel ?? `Disminuir ${label}`) : (increaseLabel ?? `Aumentar ${label}`)
    return (
      <button
        type="button"
        className={`spin-button__button spin-button__button--${kind}`}
        tabIndex={-1}
        aria-label={name}
        aria-controls={id}
        aria-disabled={limit ? 'true' : undefined}
        disabled={disabled}
        onClick={() => !limit && move(kind === 'decrease' ? -step : step, true)}
      >
        <span className="spin-button__circle">
          <svg className="spin-button__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d={kind === 'decrease' ? 'M6 12h12' : 'M6 12h12M12 6v12'} fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
      </button>
    )
  }

  return (
    <div className={['spin-button', invalid && 'spin-button--error', className].filter(Boolean).join(' ')}>
      <div className="spin-button__control">
        {button('decrease')}
        <input
          {...props}
          id={id}
          type="text"
          role="spinbutton"
          inputMode="numeric"
          autoComplete="off"
          className="spin-button__input"
          size={Math.max(1, text.length)}
          value={text}
          disabled={disabled}
          readOnly={readOnly}
          aria-label={labelled ? undefined : label}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={valueText}
          aria-invalid={invalid ? true : undefined}
          aria-errormessage={error ? errorId : undefined}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
        />
        {button('increase')}
      </div>
      {error && (
        <p id={errorId} className="spin-button__error" role="alert">
          {error}
        </p>
      )}
      <span role="status" className="spin-button__status">
        {announced !== null && announced === value ? (valueText ?? String(value)) : ''}
      </span>
    </div>
  )
}
