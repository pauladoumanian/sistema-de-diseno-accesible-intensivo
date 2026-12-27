import { useState } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn, waitFor } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'
import { Button } from '../Button'
import { Drawer, type DrawerProps } from './Drawer'
import { contract } from './Drawer.a11y'
// Las ilustraciones se ven en su propio marco (iframe), que no carga los tokens de la documentación.
import '../docs/doc-tokens.css'

// El drawer se abre desde un button, como en producto: así se ve la animación de entrada y de
// salida cada vez que se invoca, y se prueba que el focus vuelve a ese button al cerrar.
const TRIGGER = 'Abrir drawer'

type DemoProps = DrawerProps & { triggerLabel?: string }

const DrawerDemo = ({ triggerLabel = TRIGGER, defaultOpen = false, onOpenChange, children, ...props }: DemoProps) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <>
      <Button label={triggerLabel} onClick={() => setOpen(true)} />
      <Drawer
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          onOpenChange?.(next)
        }}
      >
        {children ?? <DemoContent />}
      </Drawer>
    </>
  )
}

// Hueco de contenido, como el de Figma (Drawer/slot): una caja punteada con «Contenido».
const DemoContent = ({ label = 'Contenido' }: { label?: string }) => (
  <div
    style={{
      flex: 1,
      display: 'grid',
      placeItems: 'center',
      minBlockSize: 'calc(var(--size-control-lg) * 4)',
      border: 'var(--border-width-1) dashed var(--color-border-strong)',
      borderRadius: 'var(--radius-8)',
      background: 'var(--color-bg-subtle)',
      color: 'var(--color-text-secondary)',
    }}
  >
    {label}
  </div>
)

const meta = preview.meta({
  component: Drawer,
  args: { title: 'Disponibilidad', onOpenChange: fn() },
  argTypes: {
    size: { control: 'radio', options: ['small', 'medium', 'large'] },
  } as object,
  parameters: {
    layout: 'centered',
    // Panel «Tokens»: el nombre en Figma de cada selector del CSS.
    tokens: {
      scope: '.drawer',
      parts: {
        Scrim: '::backdrop',
        Cabecera: '.drawer__header',
        Título: '.drawer__title',
        'Botón de cerrar': '.drawer__close',
        'Texto oculto': '.drawer__hidden-text',
        Contenido: '.drawer__body',
        'Título del paso': '.drawer__step-title',
        Contenedor: '.drawer',
      },
      variants: { Animación: { Entrada: '', Salida: '[data-closing]' } },
      always: ['Animación'],
      ignore: ['.drawer--preview'],
    },
    // Pestaña «Teclado»: las teclas del contrato.
    keyboard: contract.keyboard,
    // Pestaña «Lector de pantalla»: pasos que se ejecutan con «Ejecutar la prueba».
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Activar', command: 'act' },
      ],
    },
    controls: { include: ['size', 'title', 'stepTitle'] },
  },
  render: (args) => <DrawerDemo {...args} />,
})

// El drawer es modal y ocupa toda la pantalla: en la página de Docs se enseña dentro de su propio
// marco (iframe) para que no tape la página. Default es la excepción: va en línea, porque los
// controles de la tabla de props no llegan a un marco y tienen que poder cambiar el tamaño.
const inFrame = { docs: { story: { inline: false, height: '520px' } } }

// --- Visibles en la barra lateral: el drawer con controles ---
// Pulsa «Abrir drawer» para abrirlo y ver cómo entra; ciérralo para ver cómo sale.

export const Default = meta.story({})

// Todas las filas de teclado del contrato (Drawer.a11y.ts). Es un test: no sale en la barra lateral,
// las teclas se ven en la pestaña «Teclado».
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: TRIGGER })
    const closed = () => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()

    // Tab lleva el focus al button que abre el drawer; Enter lo abre y el focus va al button de cerrar.
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const dialog = await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    const close = canvas.getByRole('button', { name: 'Cerrar' })
    await waitFor(() => expect(close).toHaveFocus())

    // Tab recorre solo los elementos del drawer: con un único elemento, el focus no sale de él.
    await userEvent.tab()
    await expect(close).toHaveFocus()

    // Shift + Tab, hacia atrás: desde el primero va al último, sin salir del drawer.
    await userEvent.tab({ shift: true })
    await expect(close).toHaveFocus()

    // Esc cierra el drawer y el focus vuelve al button que lo abrió.
    await userEvent.keyboard('{Escape}')
    await waitFor(closed)
    await expect(dialog).not.toBeVisible()
    await waitFor(() => expect(trigger).toHaveFocus())

    // Enter y Space activan el button de cerrar y el focus vuelve otra vez al button que lo abrió.
    await userEvent.keyboard('{Enter}')
    await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus())
    await userEvent.keyboard('{Enter}')
    await waitFor(closed)
    await waitFor(() => expect(trigger).toHaveFocus())

    await userEvent.keyboard('[Space]')
    await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus())
    await userEvent.keyboard('[Space]')
    await waitFor(closed)
    await waitFor(() => expect(trigger).toHaveFocus())
  },
})

// --- Nombre accesible y focus al abrir ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    // El dialog se llama como su title, que es un heading de nivel 2; el button de cerrar, «Cerrar».
    await expect(await canvas.findByRole('dialog', { name: 'Disponibilidad' })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 2, name: 'Disponibilidad' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Cerrar' })).toBeVisible()
  },
})

export const InitialFocus = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    // Al abrir, el focus va al button de cerrar, el primer elemento enfocable.
    await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus())
  },
})

export const StepTitle = meta.story({
  tags: ['!dev'],
  parameters: inFrame,
  args: { defaultOpen: true, stepTitle: 'Configura tu escapada' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { level: 3, name: 'Configura tu escapada' })).toBeVisible()
  },
})

// El scrim cierra el drawer: un clic fuera del panel llega al <dialog>.
export const ScrimClick = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ args, canvas }) => {
    const dialog = await canvas.findByRole('dialog', { name: 'Disponibilidad' })
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 1, clientY: 1 }))
    await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
  },
})

// --- Ilustraciones de la documentación: valores fijos ---

// Tamaños: un button por tamaño; cada uno abre su drawer.
const SizesDemo = () => {
  const [size, setSize] = useState<DrawerProps['size'] | null>(null)
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-6)' }}>
      {(['small', 'medium', 'large'] as const).map((value) => (
        <Button
          key={value}
          variant="primary"
          label={`Drawer ${value[0].toUpperCase() + value.slice(1)}`}
          onClick={() => setSize(value)}
        />
      ))}
      <Drawer title="Disponibilidad" size={size ?? 'small'} open={size !== null} onOpenChange={() => setSize(null)}>
        <DemoContent />
      </Drawer>
    </div>
  )
}

export const Sizes = meta.story({
  tags: ['!dev'],
  parameters: inFrame,
  render: () => <SizesDemo />,
})

// Behavior: el button que abre el drawer, para ver cómo entra y cómo sale.
export const Animation = meta.story({
  tags: ['!dev'],
  parameters: inFrame,
  args: { size: 'small' },
  // Sin texto en el hueco: lo que se mira es el movimiento.
  render: (args) => (
    <DrawerDemo {...args}>
      <DemoContent label="" />
    </DrawerDemo>
  ),
})

// Lo que anuncia un lector de pantalla, con el lector virtual de Guidepup (roles y estados en inglés).
// No sustituye a las pruebas con lectores reales: están en manualChecks del contrato.
// Va al final del fichero: el lector instala su propio user-event en la página y, después, los
// tests que escriben en un campo con el de Storybook fallan.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  play: async ({ canvas, canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      await expect(await virtual.lastSpokenPhrase()).toBe('button, Abrir drawer')

      // Al abrir se anuncian el diálogo, con su title, y el button de cerrar, que recibe el focus.
      await virtual.clearSpokenPhraseLog()
      await virtual.act()
      await waitFor(() => expect(canvas.getByRole('button', { name: 'Cerrar' })).toHaveFocus())
      await waitFor(async () => expect(await virtual.lastSpokenPhrase()).toBe('button, Cerrar'))
      await expect(await virtual.spokenPhraseLog()).toContain('dialog, Disponibilidad')

      // Al cerrar con Esc se anuncia el button que lo abrió.
      await virtual.clearSpokenPhraseLog()
      await virtual.press('Escape')
      await waitFor(async () => expect(await virtual.lastSpokenPhrase()).toBe('button, Abrir drawer'))
    } finally {
      await virtual.stop()
    }
  },
})
