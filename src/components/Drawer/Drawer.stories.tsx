import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn, waitFor } from 'storybook/test'
import { Button } from '../Button'
import { Drawer, type DrawerProps } from './Drawer'

// Hueco de ejemplo para el contenido del paso (Drawer slot en Figma).
const slot = <div className="drawer-slot">Contenido del paso</div>

// Un button abre el drawer y el drawer devuelve el focus a ese button al cerrar.
// `open` es el estado inicial (State = Open / Closed en Figma) y se puede cambiar con el control.
const Demo = ({ open: openArg = true, onOpenChange, ...props }: DrawerProps) => {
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
    open: true,
    size: 'small',
    title: 'Disponibilidad',
    stepTitle: 'Configura tu escapada',
    showClose: true,
    onOpenChange: fn(),
    onBack: fn(),
  },
  argTypes: {
    open: { control: 'boolean' },
    size: { control: 'radio', options: ['small', 'medium', 'large'] },
    back: { control: 'boolean' },
    showClose: { control: 'boolean' },
  },
  parameters: {
    // El drawer ocupa toda la altura: la story usa todo el espacio.
    layout: 'fullscreen',
    controls: { include: ['open', 'size', 'back', 'showClose', 'title', 'stepTitle'] },
  },
  // La key reinicia el estado cuando el control `open` cambia. En la página de documentación el
  // panel se pinta en su sitio (no modal): si no, taparía la propia página.
  render: (args, { viewMode }) => <Demo key={String(args.open)} {...args} modal={viewMode !== 'docs'} />,
})

// --- Visibles en la barra lateral: primer paso y paso siguiente (Back de Figma), y el teclado ---

export const FirstStep = meta.story({
  args: { back: false },
})

export const NextStep = meta.story({
  args: { back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' },
})

// --- Ilustraciones fijas para la documentación: no cambian con los controles ---
// Pintan el panel en su sitio (`modal={false}`), sin scrim y sin atrapar el focus de la página.

const labelStyle = {
  fontFamily: 'var(--doc-font-family)',
  fontSize: 'var(--doc-body-size)',
  fontWeight: 'var(--doc-body-weight)',
  lineHeight: 'var(--doc-body-line-height)',
} as const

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

// Tamaños: los tres anchos, uno debajo de otro (el de 1280 px no cabe al lado).
export const Sizes = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--doc-space-6)' }}>
      {(
        [
          ['small', 'Small · 424 px'],
          ['medium', 'Medium · 880 px'],
          ['large', 'Large · 1280 px'],
        ] as const
      ).map(([size, label]) => (
        <div key={size} style={{ display: 'grid', gap: 'var(--doc-space-2)', justifyItems: 'start' }}>
          <span style={labelStyle}>{label}</span>
          <Drawer open modal={false} size={size} title="Disponibilidad" stepTitle="Configura tu escapada">
            {slot}
          </Drawer>
        </div>
      ))}
    </div>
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
  args: { back: true, stepTitle: 'Elige horario', backLabel: 'Volver a Configura tu escapada' },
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

// Medidas: ancho máximo de cada tamaño (size/drawer/*), 44 × 44 px de los buttons de icono.
export const SizeWidths = meta.story({
  tags: ['!dev'],
  render: () => (
    <>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Drawer key={size} open modal={false} size={size} title={`Drawer ${size}`} stepTitle="Paso">
          {slot}
        </Drawer>
      ))}
    </>
  ),
  play: async ({ canvas }) => {
    const maxWidth = (name: string) => getComputedStyle(canvas.getByRole('dialog', { name })).maxInlineSize
    await expect(maxWidth('Drawer small')).toBe('424px')
    await expect(maxWidth('Drawer medium')).toBe('880px')
    await expect(maxWidth('Drawer large')).toBe('1280px')
    const close = canvas.getAllByRole('button', { name: 'Cerrar' })[0].getBoundingClientRect()
    await expect(close.width).toBe(44)
    await expect(close.height).toBe(44)
  },
})

// Sin button de cerrar (Show close = false): el drawer sigue teniendo nombre y contenido.
export const WithoutClose = meta.story({
  tags: ['!dev'],
  args: { showClose: false },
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
