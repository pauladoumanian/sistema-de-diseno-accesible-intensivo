import { useEffect, useId, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react'
import closeIcon from './icon-close.svg'
import backIcon from './icon-back.svg'
import './Drawer.css'

// Elementos a los que llega Tab dentro del drawer.
const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export type DrawerProps = Omit<ComponentPropsWithRef<'dialog'>, 'children' | 'title' | 'open' | 'onClose'> & {
  /** Si el drawer está abierto (`State = Open / Closed` en Figma). Con él, lo controlas desde fuera. */
  open?: boolean
  /** Si empieza abierto, cuando no lo controlas con `open`. */
  defaultOpen?: boolean
  /** Se llama al abrir o cerrar: con Esc, con el button de cerrar o pulsando el scrim. */
  onOpenChange?: (open: boolean) => void
  /**
   * Tamaño (`Size`). `small`: 424 px, el de por defecto. `medium`: 880 px. `large`: 1280 px.
   * Es un ancho máximo: en pantallas estrechas el panel ocupa todo el ancho.
   */
  size?: 'small' | 'medium' | 'large'
  /** Título del drawer (`Title` en Figma). Es su nombre accesible: «Disponibilidad». */
  title: string
  /** Título del paso (`Step title` en Figma). Al cambiarlo, el focus pasa a él: «Configura tu escapada». */
  stepTitle: string
  /** Si es true, añade el button de volver al paso anterior (`Back` en Figma): desde el segundo paso. */
  back?: boolean
  /** Nombre accesible del button de volver: dice adónde vuelve, «Volver a Configura tu escapada». */
  backLabel?: string
  /** Se llama al pulsar el button de volver. */
  onBack?: () => void
  /** Si es true, muestra el button de cerrar (`Show close` en Figma). Mejor dejarlo siempre visible. */
  showClose?: boolean
  /** Nombre accesible del button de cerrar. */
  closeLabel?: string
  /** El contenido del paso (`Content` en Figma). El button principal va al final. */
  children?: ReactNode
  /**
   * Si es false, el panel se pinta en su sitio, sin scrim y sin atrapar el focus. Solo para
   * enseñarlo en la documentación: en la aplicación siempre es modal.
   */
  modal?: boolean
}

/**
 * Panel lateral que se abre sobre la página para completar una tarea sin salir de ella,
 * como configurar la reserva paso a paso. Es un dialog modal: el resto de la página queda
 * inerte, el focus no sale del panel y Esc lo cierra.
 */
export const Drawer = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  size = 'small',
  title,
  stepTitle,
  back = false,
  backLabel,
  onBack,
  showClose = true,
  closeLabel = 'Cerrar',
  modal = true,
  className,
  children,
  ref,
  ...props
}: DrawerProps) => {
  const [openState, setOpenState] = useState(defaultOpen)
  const open = openProp ?? openState
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const stepTitleRef = useRef<HTMLHeadingElement | null>(null)
  const previousStepTitle = useRef(stepTitle)

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  // El navegador atrapa el focus, vuelve inerte la página, cierra con Esc y devuelve el focus
  // al button que abrió el dialog: showModal() hace todo eso.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !modal) return
    if (open && !dialog.open) {
      // El focus entra en el drawer: va al primer elemento enfocable, que es el title (tabindex -1).
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open, modal])

  // Al cambiar de paso, el focus pasa al Step title para que el lector de pantalla lo anuncie.
  useEffect(() => {
    if (previousStepTitle.current !== stepTitle) {
      previousStepTitle.current = stepTitle
      if (open) stepTitleRef.current?.focus()
    }
  }, [stepTitle, open])

  const classes = ['drawer', size !== 'small' && `drawer--${size}`, !modal && 'drawer--inline', className]
    .filter(Boolean)
    .join(' ')

  return (
    <dialog
      {...props}
      ref={(node) => {
        dialogRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) ref.current = node
      }}
      className={classes}
      aria-labelledby={titleId}
      aria-modal="true"
      open={modal ? undefined : open}
      onClose={() => {
        // Esc cierra el dialog por su cuenta: sincronizamos el estado.
        if (open) setOpen(false)
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        // Esc cierra el drawer. Lo atendemos nosotros (en vez de dejar el cancel nativo) para que
        // el estado siga siendo la fuente de verdad; al cerrar con dialog.close() el navegador
        // devuelve el focus al button que lo abrió.
        if (modal && event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          setOpen(false)
        }
        // Tab y Shift + Tab recorren solo el drawer: desde el último vuelve al primero y al revés.
        if (modal && event.key === 'Tab' && !event.defaultPrevented) {
          const tabbable = [...event.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)]
          const first = tabbable[0]
          const last = tabbable[tabbable.length - 1]
          const active = document.activeElement
          if (!first) {
            event.preventDefault()
          } else if (event.shiftKey && (active === first || !tabbable.includes(active as HTMLElement))) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && active === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }}
      onClick={(event) => {
        props.onClick?.(event)
        // El scrim es el ::backdrop del dialog: un clic sobre él llega al propio dialog.
        if (modal && event.target === event.currentTarget) setOpen(false)
      }}
    >
      <div className="drawer__header">
        <h2 id={titleId} tabIndex={-1} className="drawer__title">
          {title}
        </h2>
        {showClose && (
          <button type="button" className="drawer__icon-button" aria-label={closeLabel} onClick={() => setOpen(false)}>
            <img src={closeIcon} alt="" className="drawer__icon" />
          </button>
        )}
      </div>
      <div className="drawer__body">
        <div className="drawer__step">
          {back && (
            <button type="button" className="drawer__icon-button" aria-label={backLabel ?? 'Volver'} onClick={onBack}>
              <img src={backIcon} alt="" className="drawer__icon" />
            </button>
          )}
          <h3 ref={stepTitleRef} tabIndex={-1} className="drawer__step-title">
            {stepTitle}
          </h3>
        </div>
        {children}
      </div>
    </dialog>
  )
}
