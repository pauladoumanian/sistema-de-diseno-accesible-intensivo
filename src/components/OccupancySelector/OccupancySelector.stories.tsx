import { useEffect, useRef, type ReactNode } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn, waitFor } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'
import { Button } from '../Button'
import {
  OccupancyPanelContent,
  OccupancySelector,
  type OccupancySelectorProps,
} from './OccupancySelector'
import { contract } from './OccupancySelector.a11y'
// Las ilustraciones se ven en su propio marco (iframe), que no carga los tokens de la documentación.
import '../docs/doc-tokens.css'

type State = 'enabled' | 'focus'
type DemoProps = OccupancySelectorProps & { state?: State }

// El ancho del trigger en Figma (376 px) y sitio debajo para el panel, que se superpone.
const Frame = ({ children, tall = true }: { children: ReactNode; tall?: boolean }) => (
  <div
    style={{
      inlineSize: 'calc(var(--space-10) * 6 - var(--space-2))',
      maxInlineSize: '100%',
      minBlockSize: tall ? 'calc(var(--space-10) * 8)' : undefined,
    }}
  >
    {children}
  </div>
)

// `state` no es una prop (Focus lo da el navegador): fuerza la pseudoclase del addon pseudo-states.
const Demo = ({ state = 'enabled', ...props }: DemoProps) => {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    root.current?.querySelector('.occupancy-selector__trigger')?.classList.toggle('pseudo-focus-visible', state === 'focus')
  }, [state])
  return (
    <div ref={root}>
      <OccupancySelector {...props} />
    </div>
  )
}

const meta = preview.meta({
  component: OccupancySelector,
  args: { label: 'Viajeros', showLabel: true, maxPeople: 8, onValueChange: fn(), onOpenChange: fn() },
  argTypes: {
    label: { control: 'text' },
    showLabel: { control: 'boolean' },
    // Desactivado no recibe el focus ni responde al ratón: con disabled, state no sale ni se aplica.
    state: { control: 'radio', options: ['enabled', 'focus'], if: { arg: 'disabled', truthy: false } },
    defaultOpen: { control: 'boolean', name: 'open (Panel=Open)' },
    disabled: { control: 'boolean' },
    maxPeople: { control: 'number' },
  } as object,
  parameters: {
    layout: 'centered',
    // Panel «Tokens»: el nombre en Figma de cada selector del CSS.
    tokens: {
      scope: '.occupancy-selector',
      parts: {
        Trigger: '.occupancy-selector__trigger',
        Icono: '.occupancy-selector__icon',
        Chevron: '.occupancy-selector__chevron',
        'Label y value': '.occupancy-selector__text',
        Label: '.occupancy-selector__label',
        Value: '.occupancy-selector__value',
        Panel: '.occupancy-selector__panel',
        'Contenido del panel': '.occupancy-selector__content',
        Mensaje: '.occupancy-selector__message',
        Fila: '.occupancy-selector__row',
        'Textos de la fila': '.occupancy-selector__label-group',
        'Label de la fila': '.occupancy-selector__row-label',
        'Descripción de la fila': '.occupancy-selector__row-description',
        'Lista de menores': '.occupancy-selector__minors',
        'Texto oculto': '.occupancy-selector__hidden',
      },
      variants: { Panel: { Closed: '', Open: '[aria-expanded="true"]' } },
    },
    // Pestaña «Teclado»: las teclas del contrato.
    keyboard: contract.keyboard,
    // Pestaña «Lector de pantalla»: pasos que se ejecutan con «Ejecutar la prueba».
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Activar', command: 'act' },
        { label: 'Siguiente', command: 'next' },
        { label: 'Siguiente', command: 'next' },
        { label: 'Siguiente', command: 'next' },
        { label: 'Siguiente', command: 'next' },
      ],
    },
    controls: { include: ['label', 'showLabel', 'state', 'open (Panel=Open)', 'disabled', 'maxPeople'] },
  },
  // Al abrir o cerrar desde los controles se vuelve a montar con ese estado inicial.
  render: (args) => (
    <Frame>
      <Demo key={String(args.defaultOpen)} {...(args as DemoProps)} />
    </Frame>
  ),
})

// El Occupancy selector no tiene variantes visuales: una sola story con todos los controles.
export const Default = meta.story({})

// Todas las filas de teclado del contrato (OccupancySelector.a11y.ts). Es un test: no sale en la barra lateral,
// las teclas se ven en la pestaña «Teclado».
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--doc-space-4)' }}>
      <Button variant="secondary" label="Antes" />
      <Frame>
        <OccupancySelector {...args} />
      </Frame>
      <Button variant="secondary" label="Después" />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const before = canvas.getByRole('button', { name: 'Antes' })
    const after = canvas.getByRole('button', { name: 'Después' })
    const trigger = canvas.getByRole('button', { name: 'Viajeros 2 personas, 1 habitación' })
    const panel = () => canvas.queryByRole('group', { name: 'Viajeros' })

    // Tab y Shift + Tab llegan al trigger.
    await userEvent.tab()
    await expect(before).toHaveFocus()
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(before).toHaveFocus()
    await userEvent.tab()

    // Enter abre el panel; el focus se queda en el trigger y el siguiente Tab entra en el panel.
    await userEvent.keyboard('{Enter}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(panel()).toBeVisible()
    await expect(trigger).toHaveFocus()
    await userEvent.tab()
    const adults = canvas.getByRole('spinbutton', { name: 'Adultos' })
    await expect(adults).toHaveFocus()

    // Arrow Up / Arrow Down en un spin button.
    await userEvent.keyboard('{ArrowUp}')
    await expect(adults).toHaveAttribute('aria-valuenow', '3')

    // Tab recorre el select, habitaciones y «Aplicar»; Shift + Tab vuelve atrás.
    await userEvent.tab()
    await expect(canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('spinbutton', { name: 'Habitaciones' })).toHaveFocus()
    await userEvent.tab()
    const apply = canvas.getByRole('button', { name: 'Aplicar' })
    await expect(apply).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(canvas.getByRole('spinbutton', { name: 'Habitaciones' })).toHaveFocus()

    // Esc cierra sin aplicar y devuelve el focus al trigger.
    await userEvent.keyboard('{Escape}')
    await expect(panel()).not.toBeInTheDocument()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAccessibleName('Viajeros 2 personas, 1 habitación')
    await expect(args.onValueChange).not.toHaveBeenCalled()

    // Space abre; «Aplicar» con Enter guarda, cierra y devuelve el focus al trigger.
    await userEvent.keyboard('[Space]')
    await expect(panel()).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard('{ArrowUp}')
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Aplicar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(panel()).not.toBeInTheDocument()
    await expect(trigger).toHaveFocus()
    await expect(trigger).toHaveAccessibleName('Viajeros 3 personas, 1 habitación')
    await expect(args.onValueChange).toHaveBeenCalledWith({ adults: 3, minors: [], rooms: 1 })

    // Salir del panel con Tab lo cierra sin aplicar.
    await userEvent.keyboard('{Enter}')
    for (let i = 0; i < 4; i++) await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Aplicar' })).toHaveFocus()
    await userEvent.tab()
    await expect(after).toHaveFocus()
    await expect(panel()).not.toBeInTheDocument()
  },
})

// --- Comprobaciones sin interés visual: salen de la barra lateral, el CI las ejecuta ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Viajeros 2 personas, 1 habitación' })
    const panel = canvas.getByRole('group', { name: 'Viajeros' })
    await expect(trigger).toHaveAttribute('aria-controls', panel.id)
    await expect(canvas.getByRole('spinbutton', { name: 'Adultos' })).toHaveAccessibleDescription('A partir de 18 años')
    await expect(canvas.getByRole('button', { name: 'Quitar adulto' })).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Añadir habitación' })).toBeInTheDocument()
  },
})

// Añadir un menor al elegir la edad, anunciarlo y eliminarlo; el focus vuelve al select.
export const AddAndRemoveMinors = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })
    await userEvent.selectOptions(select, '10')
    await expect(canvas.getByText('Niño/a de 10 años')).toBeVisible()
    await expect(select).toHaveValue('')
    await userEvent.selectOptions(select, '1')
    await expect(canvas.getByText('Bebé de 0 a 23 meses')).toBeVisible()
    await expect(canvas.getByText(/Bebé de 0 a 23 meses, añadido\. 4 personas en total\./)).toBeInTheDocument()

    // Eliminar el primero: el focus va al «Eliminar» del siguiente; luego, al select.
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminar niño/a de 10 años' }))
    await expect(canvas.getByText(/Niño\/a de 10 años, eliminado\. 3 personas en total\./)).toBeInTheDocument()
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Eliminar bebé de 0 a 23 meses' })).toHaveFocus())
    await userEvent.click(canvas.getByRole('button', { name: 'Eliminar bebé de 0 a 23 meses' }))
    await waitFor(() => expect(select).toHaveFocus())
    await expect(canvas.queryByRole('list', { name: 'Menores' })).not.toBeInTheDocument()

    // Nada cambia fuera hasta pulsar «Aplicar».
    await expect(canvas.getByRole('button', { name: 'Viajeros 2 personas, 1 habitación' })).toBeInTheDocument()
  },
})

// Lo que anuncia el lector sin mover el focus: el valor de los spin buttons con su unidad, y cada
// menor añadido, también dos seguidos de la misma edad.
export const Announcements = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  play: async ({ canvas, userEvent }) => {
    const statuses = () => canvas.getAllByRole('status').map((s) => s.textContent ?? '')
    await userEvent.click(canvas.getByRole('button', { name: 'Añadir adulto' }))
    await expect(canvas.getByRole('spinbutton', { name: 'Adultos' })).toHaveAttribute('aria-valuetext', '3 adultos')
    await expect(statuses()).toContain('3 adultos')
    await userEvent.click(canvas.getByRole('button', { name: 'Añadir habitación' }))
    await expect(statuses()).toContain('2 habitaciones')

    const select = canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })
    const announced = () => statuses().map((s) => s.replace(/\u00a0/g, ''))
    await userEvent.selectOptions(select, '10')
    const first = statuses().find((s) => s.startsWith('Niño/a'))
    await expect(announced()).toContain('Niño/a de 10 años, añadido. 4 personas en total.')
    await userEvent.selectOptions(select, '10')
    await expect(announced()).toContain('Niño/a de 10 años, añadido. 5 personas en total.')
    // Con dos avisos iguales seguidos, el texto también cambia (un espacio duro sí y otro no).
    // Dos niños de la misma edad tienen el mismo «Eliminar»: da igual cuál se pulse.
    await userEvent.click(canvas.getAllByRole('button', { name: 'Eliminar niño/a de 10 años' })[0])
    await userEvent.selectOptions(select, '10')
    await expect(statuses().find((s) => s.startsWith('Niño/a'))).not.toBe(first)
  },
})

// Con 8 personas: el select se desactiva, + también y el mensaje lo explica.
export const MaxPeople = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true, defaultValue: { adults: 7, minors: [], rooms: 1 } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' }), '5')
    await expect(canvas.getByText('Máximo 8 personas por reserva.')).toBeVisible()
    await expect(canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Añadir adulto' })).toHaveAttribute('aria-disabled', 'true')
  },
})

// No puede haber más habitaciones que adultos: al quitar un adulto, las habitaciones bajan y se dice.
export const RoomsFollowAdults = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true, defaultValue: { adults: 2, minors: [], rooms: 2 } },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Añadir habitación' })).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Quitar adulto' }))
    await expect(canvas.getByRole('spinbutton', { name: 'Habitaciones' })).toHaveAttribute('aria-valuenow', '1')
    await expect(canvas.getByText('Ahora hay 1 habitación: como máximo, una por adulto.')).toBeVisible()
  },
})

// Pulsar fuera cierra sin aplicar.
export const ClickOutside = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true },
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--doc-space-4)' }}>
      <Frame>
        <OccupancySelector {...args} />
      </Frame>
      <Button variant="secondary" label="Fuera" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('group', { name: 'Viajeros' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Fuera' }))
    await expect(canvas.queryByRole('group', { name: 'Viajeros' })).not.toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Fuera' })).toHaveFocus()
  },
})

export const Disabled = meta.story({
  tags: ['!dev'],
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Viajeros 2 personas, 1 habitación' })).toBeDisabled()
  },
})

// El trigger mide 56 px (size/control/lg) y los controles del panel, 44 × 44 px o más.
export const TargetSize = meta.story({
  tags: ['!dev'],
  args: { defaultOpen: true, defaultValue: { adults: 2, minors: [10], rooms: 1 } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /^Viajeros/ }).getBoundingClientRect().height).toBeGreaterThanOrEqual(56)
    await expect(canvas.getByRole('button', { name: 'Aplicar' }).getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
  },
})

// --- Ilustraciones de la documentación: valores fijos, no cambian con los controles ---

const labelStyle = {
  fontFamily: 'var(--doc-font-family)',
  fontSize: 'var(--doc-body-size)',
  fontWeight: 'var(--doc-body-weight)',
  lineHeight: 'var(--doc-body-line-height)',
} as const

const Labeled = ({ name, children }: { name: string; children: ReactNode }) => (
  <div style={{ display: 'grid', gap: 'var(--doc-space-2)', alignContent: 'start' }}>
    <span style={labelStyle}>{name}</span>
    {children}
  </div>
)

const row = { display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-8)', alignItems: 'flex-start' } as const

// Variantes: Closed y Open.
export const VariantClosed = meta.story({
  tags: ['!dev'],
  render: () => (
    <Frame tall={false}>
      <OccupancySelector />
    </Frame>
  ),
})

export const VariantOpen = meta.story({
  tags: ['!dev'],
  render: () => (
    <Frame>
      <OccupancySelector defaultOpen />
    </Frame>
  ),
})

// Trigger: State (Enabled, Focus, Disabled) × Panel (Closed, Open).
export const TriggerStates = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--doc-space-8)' }}>
      <div style={row}>
        <Labeled name="Enabled · Closed">
          <Frame tall={false}>
            <Demo />
          </Frame>
        </Labeled>
        <Labeled name="Focus · Closed">
          <Frame tall={false}>
            <Demo state="focus" />
          </Frame>
        </Labeled>
        <Labeled name="Disabled · Closed">
          <Frame tall={false}>
            <Demo disabled />
          </Frame>
        </Labeled>
      </div>
    </div>
  ),
})

const PanelBox = ({ children }: { children: ReactNode }) => (
  <div className="occupancy-selector__panel" style={{ position: 'static' }}>
    {children}
  </div>
)

// Panel: por defecto, con un niño/a y un bebé, y con el mensaje de límite.
export const PanelStates = meta.story({
  tags: ['!dev'],
  render: () => {
    const apply = () => {}
    return (
      <div style={row}>
        <Labeled name="Por defecto">
          <Frame tall={false}>
            <PanelBox>
              <OccupancyPanelContent initial={{ adults: 2, minors: [], rooms: 1 }} maxPeople={8} onApply={apply} />
            </PanelBox>
          </Frame>
        </Labeled>
        <Labeled name="Con menores">
          <Frame tall={false}>
            <PanelBox>
              <OccupancyPanelContent initial={{ adults: 2, minors: [10, 1], rooms: 1 }} maxPeople={8} onApply={apply} />
            </PanelBox>
          </Frame>
        </Labeled>
        <Labeled name="Con mensaje">
          <Frame tall={false}>
            <PanelBox>
              <OccupancyPanelContent
                initial={{ adults: 8, minors: [], rooms: 1 }}
                maxPeople={8}
                onApply={apply}
                initialMessage="Máximo 8 personas por reserva."
              />
            </PanelBox>
          </Frame>
        </Labeled>
      </div>
    )
  },
})

// Ejemplos de Uso.
export const UsageDo = meta.story({
  tags: ['!dev'],
  render: () => (
    <Frame tall={false}>
      <OccupancySelector />
    </Frame>
  ),
})

export const UsageDont = meta.story({
  tags: ['!dev'],
  render: () => (
    <Frame tall={false}>
      <OccupancySelector showLabel={false} />
    </Frame>
  ),
})

// Lo que anuncia un lector de pantalla, con el lector virtual de Guidepup (roles y estados en inglés).
// No sustituye a las pruebas con lectores reales: están en manualChecks del contrato.
// Va al final del fichero: el lector instala su propio user-event en la página y, después, los
// tests que escriben en un campo con el de Storybook fallan.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const said = async () => (await virtual.spokenPhraseLog()).map((s) => s.replace(/\u00a0/g, ''))
    await virtual.start({ container: canvasElement })
    try {
      // El trigger: rol, nombre y estado, cerrado y abierto.
      await expect(await virtual.lastSpokenPhrase()).toBe('button, Viajeros 2 personas, 1 habitación, not expanded')
      await virtual.act()
      await virtual.press('Tab')
      await expect(await virtual.lastSpokenPhrase()).toBe(
        'spinbutton, Adultos, A partir de 18 años, max value 8, min value 1, current value 2 adultos',
      )
      await virtual.press('Shift+Tab')
      await expect(await virtual.lastSpokenPhrase()).toMatch(/^button, Viajeros 2 personas, 1 habitación.*, expanded$/)

      // Cambiar el valor: se anuncia con su unidad.
      await virtual.press('Tab')
      await virtual.press('ArrowUp')
      await waitFor(async () => expect(await virtual.lastSpokenPhrase()).toContain('current value 3 adultos'))

      // Añadir y eliminar un menor: se anuncia con el total, sin mover el focus.
      await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' }), '10')
      await waitFor(async () => expect(await said()).toContain('polite: Niño/a de 10 años, añadido. 4 personas en total.'))
      await userEvent.click(canvas.getByRole('button', { name: 'Eliminar niño/a de 10 años' }))
      await waitFor(async () => expect(await said()).toContain('polite: Niño/a de 10 años, eliminado. 3 personas en total.'))

      // Esc cierra y se vuelve a anunciar el trigger, cerrado.
      await virtual.press('Escape')
      await waitFor(async () =>
        expect(await virtual.lastSpokenPhrase()).toBe('button, Viajeros 2 personas, 1 habitación, not expanded'),
      )
    } finally {
      await virtual.stop()
    }
  },
})
