import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentPropsWithoutRef, type FocusEvent, type KeyboardEvent } from 'react'
import { Button } from '../Button'
import { Drawer } from '../Drawer'
import { Select } from '../Select'
import { SpinButton } from '../SpinButton'
import { minorLabel, occupancySummary, plural, type Occupancy } from './occupancy'
import './OccupancySelector.css'

export type { Occupancy } from './occupancy'

export type OccupancySelectorProps = Omit<ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange'> & {
  /** Qué se elige (`Label` en Figma). Es el label del trigger y el nombre del panel: «Viajeros». */
  label?: string
  /**
   * Muestra el label en el trigger (`Show label` en Figma). Déjalo siempre visible: sin él, el
   * resumen no dice qué se elige.
   */
  showLabel?: boolean
  /** Ocupación aplicada, si la llevas desde fuera. Con `onValueChange`. */
  value?: Occupancy
  /** Ocupación al empezar, si la lleva el propio componente. Por defecto, 2 adultos y 1 habitación. */
  defaultValue?: Occupancy
  /** Se llama con la ocupación nueva al pulsar «Aplicar». */
  onValueChange?: (value: Occupancy) => void
  /** Panel abierto (`State=Open` en Figma), si lo controlas desde fuera. Con `onOpenChange`. */
  open?: boolean
  /** Panel abierto al empezar, si lo lleva el propio componente. */
  defaultOpen?: boolean
  /** Se llama al abrir o cerrar el panel. */
  onOpenChange?: (open: boolean) => void
  /** Personas como máximo por reserva, contando adultos y menores. Por defecto, 8. */
  maxPeople?: number
  /** El trigger no se puede usar (`State=Disabled` en Figma). Explica el motivo con texto. */
  disabled?: boolean
}

const DEFAULT_VALUE: Occupancy = { adults: 2, minors: [], rooms: 1 }
/** El mismo punto de corte que el Drawer: por debajo, el panel es un Drawer. */
const MOBILE_QUERY = '(max-width: 767px)'

const ageLabel = (age: number) => (age === 0 ? 'Menos de 1 año' : plural(age, 'año', 'años'))
const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

const mobileQuery = () => (typeof window !== 'undefined' && 'matchMedia' in window ? window.matchMedia(MOBILE_QUERY) : null)

/** true por debajo de 768 px, y se actualiza al cambiar el ancho. */
const useIsMobile = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = mobileQuery()
      query?.addEventListener('change', onChange)
      return () => query?.removeEventListener('change', onChange)
    },
    () => mobileQuery()?.matches ?? false,
    () => false,
  )

const UserIcon = () => (
  <svg className="occupancy-selector__icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M12.75 13.5C16.4111 13.5 19.3918 16.4153 19.4971 20.051L19.5 20.25V21.75C19.5 22.1642 19.1642 22.5 18.75 22.5C18.3654 22.5 18.0484 22.2105 18.005 21.8375L18 21.75V20.25C18 17.4111 15.7462 15.0982 12.9305 15.003L12.75 15H11.25C8.41112 15 6.09818 17.2538 6.00304 20.0695L6 20.25V21.75C6 22.1642 5.66421 22.5 5.25 22.5C4.86537 22.5 4.54837 22.2105 4.50505 21.8375L4.5 21.75V20.25C4.5 16.5889 7.41531 13.6082 11.051 13.5029L11.25 13.5H12.75ZM12 1.5C14.899 1.5 17.25 3.85104 17.25 6.75C17.25 9.64896 14.899 12 12 12C9.10104 12 6.75 9.64896 6.75 6.75C6.75 3.85104 9.10104 1.5 12 1.5ZM12 3C9.92946 3 8.25 4.67946 8.25 6.75C8.25 8.82054 9.92946 10.5 12 10.5C14.0705 10.5 15.75 8.82054 15.75 6.75C15.75 4.67946 14.0705 3 12 3Z"
      fill="currentColor"
    />
  </svg>
)

const ChevronIcon = () => (
  <svg className="occupancy-selector__chevron" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M18.2055 8.85919C18.4904 8.55849 18.9651 8.54566 19.2658 8.83054C19.5434 9.0935 19.5757 9.5182 19.3549 9.81849L19.2945 9.89081L12.5445 17.0158C12.2714 17.304 11.8267 17.3262 11.5272 17.0823L11.4555 17.0158L4.70554 9.89081C4.42066 9.59011 4.43349 9.11541 4.73419 8.83054C5.01176 8.56758 5.43759 8.55828 5.72552 8.79492L5.79447 8.85919L12 15.4095L18.2055 8.85919Z"
      fill="currentColor"
    />
  </svg>
)

const InfoIcon = () => (
  <svg className="occupancy-selector__message-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 1.5C17.799 1.5 22.5 6.201 22.5 12C22.5 17.799 17.799 22.5 12 22.5C6.201 22.5 1.5 17.799 1.5 12C1.5 6.201 6.201 1.5 12 1.5ZM12 3C7.03725 3 3 7.03725 3 12C3 16.9628 7.03725 21 12 21C16.9628 21 21 16.9628 21 12C21 7.03725 16.9628 3 12 3ZM12 6C12.6217 6 13.125 6.50325 13.125 7.125C13.125 7.74675 12.6217 8.25 12 8.25C11.3783 8.25 10.875 7.74675 10.875 7.125C10.875 6.50325 11.3783 6 12 6ZM12 9.75C12.3846 9.75 12.7016 10.0395 12.745 10.4125L12.75 10.5V17.25C12.75 17.6642 12.4142 18 12 18C11.6154 18 11.2984 17.7105 11.255 17.3375L11.25 17.25V10.5C11.25 10.0858 11.5858 9.75 12 9.75Z"
      fill="currentColor"
    />
  </svg>
)

export type OccupancyPanelContentProps = {
  /** La ocupación con la que se abre el panel. */
  initial: Occupancy
  maxPeople: number
  /** «Aplicar»: la ocupación nueva. */
  onApply: (value: Occupancy) => void
  /** Mensaje de límite con el que empieza (solo para la documentación). */
  initialMessage?: string
}

/**
 * Lo que hay dentro del panel: adultos, menores, habitaciones y «Aplicar». Lleva su propio borrador:
 * nada cambia fuera hasta pulsar «Aplicar». Se usa igual en desktop y dentro del Drawer en mobile.
 */
export const OccupancyPanelContent = ({ initial, maxPeople, onApply, initialMessage = '' }: OccupancyPanelContentProps) => {
  const id = useId()
  const [draft, setDraft] = useState(initial)
  const [message, setMessage] = useState(initialMessage)
  // Aviso de la lista de menores. Un espacio duro al final, uno sí y otro no, hace que el texto
  // cambie siempre: así el lector lo anuncia aunque se repita (dos menores de la misma edad seguidos).
  const [announcement, setAnnouncement] = useState({ text: '', id: 0 })
  const announce = (text: string) => setAnnouncement((prev) => ({ text, id: prev.id + 1 }))
  const focusAfterRemove = useRef<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const selectRef = useRef<HTMLSelectElement>(null)

  const people = draft.adults + draft.minors.length
  const full = people >= maxPeople
  const maxMessage = `Máximo ${maxPeople} personas por reserva.`

  // Al eliminar un menor, el focus va al «Eliminar» del siguiente; si no queda ninguno, al select.
  useEffect(() => {
    const index = focusAfterRemove.current
    if (index === null) return
    focusAfterRemove.current = null
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []
    ;(buttons[Math.min(index, buttons.length - 1)] ?? selectRef.current)?.focus()
  }, [draft.minors])

  const changeAdults = (adults: number) => {
    const rooms = Math.min(draft.rooms, adults)
    setDraft({ ...draft, adults, rooms })
    if (rooms < draft.rooms) setMessage(`Ahora hay ${plural(rooms, 'habitación', 'habitaciones')}: como máximo, una por adulto.`)
    else if (adults + draft.minors.length >= maxPeople) setMessage(maxMessage)
    else if (adults === 1 && adults < draft.adults) setMessage('Mínimo 1 adulto por reserva.')
    else setMessage('')
  }

  const changeRooms = (rooms: number) => {
    setDraft({ ...draft, rooms })
    setMessage(rooms >= draft.adults && rooms > draft.rooms ? 'Como máximo, una habitación por adulto.' : '')
  }

  const addMinor = (age: number) => {
    const minors = [...draft.minors, age]
    setDraft({ ...draft, minors })
    announce(`${minorLabel(age)}, añadido. ${plural(draft.adults + minors.length, 'persona', 'personas')} en total.`)
    setMessage(draft.adults + minors.length >= maxPeople ? maxMessage : '')
  }

  const removeMinor = (index: number) => {
    const age = draft.minors[index]
    setDraft({ ...draft, minors: draft.minors.filter((_, i) => i !== index) })
    announce(`${minorLabel(age)}, eliminado. ${plural(draft.adults + draft.minors.length - 1, 'persona', 'personas')} en total.`)
    setMessage('')
    focusAfterRemove.current = index
  }

  const row = (key: 'adults' | 'rooms', label: string, description?: string) => ({
    labelId: `${id}-${key}-label`,
    descriptionId: description ? `${id}-${key}-description` : undefined,
    head: (
      <div className="occupancy-selector__label-group">
        <span id={`${id}-${key}-label`} className="occupancy-selector__row-label">
          {label}
        </span>
        {description && (
          <span id={`${id}-${key}-description`} className="occupancy-selector__row-description">
            {description}
          </span>
        )}
      </div>
    ),
  })
  const adults = row('adults', 'Adultos', 'A partir de 18 años')
  const rooms = row('rooms', 'Habitaciones')

  return (
    <div className="occupancy-selector__content">
      {/* Mensaje de límite: la región está siempre en la página para que se anuncie al cambiar. */}
      <div role="status" className="occupancy-selector__status">
        {message && (
          <p className="occupancy-selector__message">
            <InfoIcon />
            {message}
          </p>
        )}
      </div>
      <span role="status" className="occupancy-selector__hidden">
        {announcement.text && announcement.text + (announcement.id % 2 ? '\u00a0' : '')}
      </span>

      <div className="occupancy-selector__row">
        {adults.head}
        <SpinButton
          label="Adultos"
          aria-labelledby={adults.labelId}
          aria-describedby={adults.descriptionId}
          value={draft.adults}
          min={1}
          max={maxPeople - draft.minors.length}
          valueText={plural(draft.adults, 'adulto', 'adultos')}
          decreaseLabel="Quitar adulto"
          increaseLabel="Añadir adulto"
          onValueChange={changeAdults}
        />
      </div>

      {draft.minors.length > 0 && (
        <ul ref={listRef} className="occupancy-selector__minors" aria-label="Menores">
          {draft.minors.map((age, index) => (
            <li key={`${index}-${age}`} className="occupancy-selector__row">
              <div className="occupancy-selector__label-group">
                <span className="occupancy-selector__row-label">{minorLabel(age)}</span>
                <span className="occupancy-selector__row-description">Edad al final de la estancia</span>
              </div>
              <Button
                variant="secondary"
                size="small"
                label="Eliminar"
                hiddenText={lower(minorLabel(age))}
                onClick={() => removeMinor(index)}
              />
            </li>
          ))}
        </ul>
      )}

      <Select
        ref={selectRef}
        label="Añadir menor (de 0 a 17 años)"
        helperText="Selecciona la edad que tendrá al final de la estancia."
        value=""
        disabled={full}
        onChange={(event) => {
          if (event.target.value !== '') addMinor(Number(event.target.value))
        }}
      >
        <optgroup label="Bebés (de 0 a 23 meses)">
          {[0, 1].map((age) => (
            <option key={age} value={age}>
              {ageLabel(age)}
            </option>
          ))}
        </optgroup>
        <optgroup label="Niños (de 2 a 17 años)">
          {Array.from({ length: 16 }, (_, i) => i + 2).map((age) => (
            <option key={age} value={age}>
              {ageLabel(age)}
            </option>
          ))}
        </optgroup>
      </Select>

      <div className="occupancy-selector__row">
        {rooms.head}
        <SpinButton
          label="Habitaciones"
          aria-labelledby={rooms.labelId}
          value={draft.rooms}
          min={1}
          max={draft.adults}
          valueText={plural(draft.rooms, 'habitación', 'habitaciones')}
          decreaseLabel="Quitar habitación"
          increaseLabel="Añadir habitación"
          onValueChange={changeRooms}
        />
      </div>

      <Button label="Aplicar" className="occupancy-selector__apply" onClick={() => onApply(draft)} />
    </div>
  )
}

/**
 * Elige cuántas personas viajan (adultos y menores, con su edad) y cuántas habitaciones necesitan.
 * Es un Disclosure: el trigger muestra el resumen y abre un panel debajo. En mobile el panel es
 * un Drawer. Nada cambia hasta pulsar «Aplicar»; Esc, pulsar fuera o salir con Tab lo cierran sin
 * aplicar.
 */
export const OccupancySelector = ({
  label = 'Viajeros',
  showLabel = true,
  value: valueProp,
  defaultValue = DEFAULT_VALUE,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  maxPeople = 8,
  disabled,
  className,
  ...props
}: OccupancySelectorProps) => {
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const mobile = useIsMobile()
  const [innerValue, setInnerValue] = useState(defaultValue)
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const value = valueProp ?? innerValue
  const open = (openProp ?? innerOpen) && !disabled

  const setOpen = (next: boolean, focusTrigger = false) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
    if (focusTrigger) triggerRef.current?.focus()
  }

  const apply = (next: Occupancy) => {
    if (valueProp === undefined) setInnerValue(next)
    onValueChange?.(next)
    // En mobile el Drawer devuelve el focus al trigger al cerrarse.
    setOpen(false, !mobile)
  }

  // En desktop, pulsar fuera cierra sin aplicar; el focus va a lo que se haya pulsado.
  useEffect(() => {
    if (!open || mobile) return
    const handle = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handle)
    return () => document.removeEventListener('pointerdown', handle)
  })

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && open && !mobile) {
      event.preventDefault()
      setOpen(false, true)
    }
  }

  // En desktop, salir del panel con Tab lo cierra sin aplicar, para no tapar lo que recibe el focus.
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (open && !mobile && next && !rootRef.current?.contains(next)) setOpen(false)
  }

  const content = <OccupancyPanelContent initial={value} maxPeople={maxPeople} onApply={apply} />

  return (
    <div
      ref={rootRef}
      className={['occupancy-selector', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      {...props}
    >
      <button
        ref={triggerRef}
        type="button"
        className="occupancy-selector__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <UserIcon />
        <span className="occupancy-selector__text">
          {showLabel && <span className="occupancy-selector__label">{label} </span>}
          <span className="occupancy-selector__value">{occupancySummary(value)}</span>
        </span>
        <ChevronIcon />
      </button>
      {mobile ? (
        <Drawer id={panelId} title={label} open={open} onOpenChange={(next) => setOpen(next)}>
          {open && content}
        </Drawer>
      ) : (
        open && (
          <div id={panelId} role="group" aria-label={label} className="occupancy-selector__panel">
            {content}
          </div>
        )
      )}
    </div>
  )
}
