import { useCallback, useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref, type SyntheticEvent } from 'react'
import './Drawer.css'

export type DrawerProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open' | 'title' | 'children' | 'aria-labelledby'> & {
  /** Tamaño (`Size` en Figma). `small`: 424 px, el de por defecto. `medium`: 880 px. `large`: 1280 px. */
  size?: 'small' | 'medium' | 'large'
  /** Título del drawer (`Title` en Figma). Es su nombre accesible: dice para qué sirve. */
  title: string
  /** Título del paso (`Step title` en Figma). Si hay varios pasos, es el heading del paso actual. Sin él, no se ve. */
  stepTitle?: string
  /** Muestra el button de cerrar (`Show close` en Figma). Por defecto, sí. Quitarlo deja a quien no usa teclado sin forma de cerrar. */
  showClose?: boolean
  /** Contenido del paso (`Content` en Figma). */
  children?: ReactNode
  /** Abierto o cerrado, si lo controlas desde fuera. Con `onOpenChange`. */
  open?: boolean
  /** Abierto al empezar, si lo lleva el propio componente. */
  defaultOpen?: boolean
  /** Se llama con `false` cuando la persona lo cierra: button de cerrar, Esc o scrim. */
  onOpenChange?: (open: boolean) => void
}

const TABBABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'

/** Segundos de la animación que tiene el drawer ahora (0 si no tiene). */
const animationSeconds = (el: HTMLElement) => {
  const first = getComputedStyle(el).animationDuration.split(',')[0]
  return Number.parseFloat(first) || 0
}

type DrawerPanelProps = {
  titleId: string
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  closeRef?: Ref<HTMLButtonElement>
  stepTitle?: string
  stepTitleRef?: Ref<HTMLHeadingElement>
  showClose?: boolean
  onClose?: () => void
  children?: ReactNode
}

/** Lo que se ve dentro del drawer: header con title y button de cerrar, y el contenido del paso. */
const DrawerPanel = ({ titleId, title, titleRef, closeRef, stepTitle, stepTitleRef, showClose = true, onClose, children }: DrawerPanelProps) => (
  <>
    <header className="drawer__header">
      <h2 id={titleId} ref={titleRef} tabIndex={-1} className="drawer__title">
        {title}
      </h2>
      {showClose && (
        <button ref={closeRef} type="button" className="drawer__close" onClick={onClose}>
          <svg className="drawer__close-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <path
              d="M18.2197 4.71973C18.5126 4.42683 18.9874 4.42683 19.2803 4.71973C19.5506 4.99009 19.5715 5.41574 19.3428 5.70996L19.2803 5.78027L13.0605 12L19.2803 18.2197C19.5732 18.5126 19.5732 18.9874 19.2803 19.2803C19.0099 19.5506 18.5843 19.5715 18.29 19.3428L18.2197 19.2803L12 13.0605L5.78027 19.2803C5.48738 19.5732 5.01262 19.5732 4.71973 19.2803C4.44936 19.0099 4.42846 18.5843 4.65723 18.29L4.71973 18.2197L10.9395 12L4.71973 5.78027C4.42683 5.48738 4.42683 5.01262 4.71973 4.71973C4.99009 4.44936 5.41574 4.42846 5.70996 4.65723L5.78027 4.71973L12 10.9395L18.2197 4.71973Z"
              fill="currentColor"
            />
          </svg>
          <span className="drawer__hidden-text">Cerrar</span>
        </button>
      )}
    </header>
    <div className="drawer__body">
      {stepTitle && (
        <h3 ref={stepTitleRef} tabIndex={-1} className="drawer__step-title">
          {stepTitle}
        </h3>
      )}
      <div className="drawer__content">{children}</div>
    </div>
  </>
)

/**
 * Panel modal que se desliza desde la derecha (desktop) o desde abajo (mobile) y deja la página
 * de detrás inerte. Es un `<dialog>` abierto con `showModal()`: el navegador da el rol, atrapa
 * el focus y bloquea lo de detrás; el componente lleva el focus al button de cerrar, lo devuelve al button que
 * lo abrió y anima la entrada y la salida.
 */
export const Drawer = ({
  size = 'small',
  title,
  stepTitle,
  showClose = true,
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  onKeyDown,
  onClick,
  onCancel,
  onClose,
  ...props
}: DrawerProps) => {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const stepTitleRef = useRef<HTMLHeadingElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const ownCloseRef = useRef(false)

  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const wanted = open ?? innerOpen
  const wantedRef = useRef(wanted)

  // Esc, el scrim y el button de cerrar pueden coincidir en el mismo instante: solo cuenta uno.
  const requestedRef = useRef(false)

  const requestClose = useCallback(() => {
    if (requestedRef.current) return
    requestedRef.current = true
    if (open === undefined) setInnerOpen(false)
    onOpenChange?.(false)
  }, [open, onOpenChange])

  // Abrir y cerrar: showModal() al abrir; al cerrar, primero la animación de salida.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    wantedRef.current = wanted
    if (wanted) requestedRef.current = false
    const finishClose = () => {
      ownCloseRef.current = true
      dialog.close()
      ownCloseRef.current = false
      dialog.removeAttribute('data-closing')
      // El focus vuelve al button que lo abrió, si sigue en la página.
      const opener = openerRef.current
      openerRef.current = null
      if (opener?.isConnected) opener.focus()
    }

    if (wanted && !dialog.open) {
      openerRef.current ??= document.activeElement instanceof HTMLElement ? document.activeElement : null
      dialog.removeAttribute('data-closing')
      dialog.showModal()
      // El focus entra en el primer elemento enfocable: el button de cerrar. Sin él, en el title.
      ;(closeRef.current ?? titleRef.current)?.focus()
    } else if (wanted && dialog.open) {
      // Se volvió a abrir mientras salía: cancela la salida.
      dialog.removeAttribute('data-closing')
    } else if (!wanted && dialog.open && !dialog.hasAttribute('data-closing')) {
      dialog.setAttribute('data-closing', '')
      if (animationSeconds(dialog) === 0) finishClose()
      else dialog.addEventListener('animationend', finishClose, { once: true })
    }

    return () => {
      dialog.removeEventListener('animationend', finishClose)
    }
  }, [wanted])

  // Si el drawer desaparece de la página estando abierto, no deja la página inerte.
  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      if (dialog?.open) {
        ownCloseRef.current = true
        dialog.close()
      }
    }
  }, [])

  // Al cambiar de paso, el focus pasa al title del paso.
  const firstStepRef = useRef(true)
  useEffect(() => {
    if (firstStepRef.current) {
      firstStepRef.current = false
      return
    }
    if (dialogRef.current?.open) (stepTitleRef.current ?? titleRef.current)?.focus()
  }, [stepTitle])

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Escape') {
      event.preventDefault()
      requestClose()
      return
    }
    if (event.key !== 'Tab') return
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(TABBABLE) ?? []).filter(
      (el) => el.checkVisibility?.() ?? true,
    )
    if (items.length === 0) {
      event.preventDefault()
      titleRef.current?.focus()
      return
    }
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    const atStart = active === first || active === titleRef.current || active === stepTitleRef.current || active === dialogRef.current
    if (event.shiftKey && atStart) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  // Esc: no lo cierra el navegador a la fuerza; pasa por requestClose para animar la salida.
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement, Event>) => {
    onCancel?.(event)
    event.preventDefault()
    requestClose()
  }

  // Clic en el scrim: el navegador lo entrega al <dialog> con el punto fuera del panel.
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    onClick?.(event)
    if (event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    const outside =
      event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
    if (outside) requestClose()
  }

  // Si algo de dentro cierra el dialog (un form method="dialog"), el estado se entera.
  const handleClose = (event: SyntheticEvent<HTMLDialogElement, Event>) => {
    onClose?.(event)
    if (!ownCloseRef.current && wantedRef.current) requestClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={['drawer', `drawer--${size}`, className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
      onCancel={handleCancel}
      onClick={handleClick}
      onClose={handleClose}
      {...props}
    >
      <DrawerPanel
        titleId={titleId}
        title={title}
        titleRef={titleRef}
        closeRef={closeRef}
        stepTitle={stepTitle}
        stepTitleRef={stepTitleRef}
        showClose={showClose}
        onClose={requestClose}
      >
        {children}
      </DrawerPanel>
    </dialog>
  )
}

/**
 * Solo para la documentación (Anatomy y Usage): el drawer abierto, sin modal, dentro de su caja,
 * para enseñarlo sin que tape la página. No sale en Figma y no se usa en producto.
 */
export const DrawerPreview = ({ size = 'small', title, stepTitle, showClose = true, children }: Pick<DrawerProps, 'size' | 'title' | 'stepTitle' | 'showClose' | 'children'>) => {
  const titleId = useId()
  return (
    <dialog open aria-labelledby={titleId} className={['drawer', `drawer--${size}`, 'drawer--preview'].join(' ')}>
      <DrawerPanel titleId={titleId} title={title} stepTitle={stepTitle} showClose={showClose}>
        {children}
      </DrawerPanel>
    </dialog>
  )
}
