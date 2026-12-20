import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from '../Button'
import { Drawer, type DrawerProps } from './Drawer'

// Hueco de ejemplo para el contenido del paso (Drawer slot en Figma).
const slot = <div className="drawer-slot">Contenido del paso</div>

// Un button abre el drawer y el drawer devuelve el focus a ese button al cerrar.
// `open` es el estado inicial (State = Open / Closed en Figma) y se puede cambiar con el control.
const Demo = ({ open: openArg = false, onOpenChange, ...props }: DrawerProps) => {
  const [open, setOpen] = useState(openArg)
  return (
    <>
      <Button label="Ver disponibilidad" onClick={() => setOpen(true)} />
      <Drawer
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          onOpenChange?.(next)
        }}
      >
        {props.children ?? slot}
      </Drawer>
    </>
  )
}

const meta = preview.meta({
  component: Drawer,
  args: {
    // Empieza cerrado: el button «Ver disponibilidad» abre el drawer lateral con su scrim.
    open: false,
    title: 'Disponibilidad',
    stepTitle: 'Configura tu escapada',
    showClose: true,
    onOpenChange: fn(),
    onBack: fn(),
  },
  argTypes: {
    open: { control: 'boolean' },
    back: { control: 'boolean' },
    showClose: { control: 'boolean' },
  },
  parameters: {
    // El drawer ocupa toda la altura: la story usa todo el espacio.
    layout: 'fullscreen',
    controls: { include: ['open', 'back', 'showClose', 'title', 'stepTitle'] },
  },
  // La key reinicia el estado cuando el control `open` cambia.
  render: (args) => <Demo key={String(args.open)} {...args} />,
})

// --- Visibles en la barra lateral: primer paso y paso siguiente (Back de Figma), y el teclado ---

export const FirstStep = meta.story({
  args: { back: false },
  // El button abre el drawer lateral, modal y con scrim.
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Ver disponibilidad' }))
    const dialog = await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    await expect(dialog).toBeVisible()
    // Es modal: está en la capa superior, con el scrim (::backdrop) detrás.
    await expect(dialog.matches(':modal')).toBe(true)
  },
})

export const NextStep = meta.story({
  args: { back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' },
})

// --- Ilustraciones fijas para la documentación: no cambian con los controles ---
// Pintan el panel en su sitio (`modal={false}`), sin scrim y sin atrapar el focus de la página.

const nextStepProps = { back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' }

export const VariantFirstStep = meta.story({
  tags: ['!dev'],
  render: () => (
    <Drawer open modal={false} title="Disponibilidad" stepTitle="Configura tu escapada">
      {slot}
    </Drawer>
  ),
})

export const VariantNextStep = meta.story({
  tags: ['!dev'],
  render: () => (
    <Drawer open modal={false} title="Disponibilidad" {...nextStepProps}>
      {slot}
    </Drawer>
  ),
})

// Estados: Closed (solo se ve el button que lo abre) y Open.
export const StatesClosed = meta.story({
  tags: ['!dev'],
  render: () => <Button label="Ver disponibilidad" />,
})

export const StatesOpen = meta.story({
  tags: ['!dev'],
  render: () => (
    <Drawer open modal={false} title="Disponibilidad" stepTitle="Configura tu escapada">
      {slot}
    </Drawer>
  ),
})

// --- Comprobaciones sin interés visual ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  args: { open: true, back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' },
  play: async ({ canvas }) => {
    // El dialog se llama como su title; los buttons de icono, por su aria-label.
    const dialog = await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    await expect(dialog).toHaveAttribute('aria-modal', 'true')
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Volver a Configura tu escapada' })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 2, name: 'Disponibilidad' })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 3, name: 'Elige horario' })).toBeVisible()
  },
})

// Medidas: ancho del panel (424 px, el de Figma) y 44 × 44 px de los buttons de icono.
export const Measures = meta.story({
  tags: ['!dev'],
  render: () => (
    <Drawer open modal={false} title="Disponibilidad" stepTitle="Configura tu escapada">
      {slot}
    </Drawer>
  ),
  play: async ({ canvas }) => {
    const dialog = canvas.getByRole('dialog', { name: 'Disponibilidad' })
    await expect(getComputedStyle(dialog).maxInlineSize).toBe('424px')
    const close = canvas.getByRole('button', { name: 'Cerrar' }).getBoundingClientRect()
    await expect(close.width).toBe(44)
    await expect(close.height).toBe(44)
  },
})

// Sin button de cerrar (Show close = false): el drawer sigue teniendo nombre y contenido.
export const WithoutClose = meta.story({
  tags: ['!dev'],
  args: { open: true, showClose: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Cerrar' })).toBeNull()
    await expect(canvas.getByRole('dialog', { name: 'Disponibilidad' })).toBeVisible()
  },
})

// --- Teclado: una sola story con todas las filas del contrato (Drawer.a11y.ts) ---

export const Teclado = meta.story({
  name: 'Teclado',
  args: { open: false, back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' },
  // Panel «Lector de pantalla»: pasos que se pueden ejecutar para oír lo que anuncia.
  parameters: {
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Siguiente', command: 'next' },
        { label: 'Activar', command: 'act' },
      ],
    },
  },
  play: async ({ args, canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Ver disponibilidad' })

    // Tab: llega al button que abre el drawer. Enter lo abre y el focus entra en el drawer (en el title).
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const dialog = await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    const close = canvas.getByRole('button', { name: 'Cerrar' })
    const back = canvas.getByRole('button', { name: 'Volver a Configura tu escapada' })
    const title = canvas.getByRole('heading', { level: 2, name: 'Disponibilidad' })
    await waitFor(() => expect(title).toHaveFocus())

    // Tab: recorre solo el drawer y, desde el último, vuelve al primero.
    await userEvent.tab()
    await expect(close).toHaveFocus()
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await expect(close).toHaveFocus()

    // Shift + Tab: al revés, y desde el primero va al último.
    await userEvent.tab({ shift: true })
    await expect(back).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(close).toHaveFocus()

    // Enter / Space: activan el button con focus (volver, en el paso siguiente).
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(args.onBack).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('[Space]')
    await expect(args.onBack).toHaveBeenCalledTimes(2)

    // Esc: cierra el drawer y el focus vuelve al button que lo abrió.
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()

    // Enter / Space también cierran con el button de cerrar, y el focus vuelve igual.
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(title).toHaveFocus())
    await userEvent.tab()
    await expect(close).toHaveFocus()
    await userEvent.keyboard('[Space]')
    await waitFor(() => expect(canvas.queryByRole('dialog')).toBeNull())
    await expect(trigger).toHaveFocus()
  },
})

// --- Ejemplos de Usage para la documentación ---

export const UsageDo = meta.story({
  tags: ['!dev'],
  render: () => (
    <Drawer open modal={false} title="Disponibilidad" stepTitle="Configura tu escapada">
      {slot}
    </Drawer>
  ),
})

export const UsageDont = meta.story({
  tags: ['!dev'],
  // Ejemplo de lo que no se hace: un drawer sin button de cerrar. No es un fallo de axe:
  // es un fallo de uso (la APG recomienda un button de cerrar visible).
  render: () => (
    <Drawer open modal={false} showClose={false} title="Disponibilidad" stepTitle="Configura tu escapada">
      {slot}
    </Drawer>
  ),
})
