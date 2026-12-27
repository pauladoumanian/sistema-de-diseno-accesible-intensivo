import preview from '../../../.storybook/preview'
import { expect, fn } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'
import { Button, type ButtonProps } from './Button'
import { contract } from './Button.a11y'

// Estado forzado desde los controles. State no es una prop de Button (los estados los da el
// navegador): el addon pseudo-states reescribe el CSS y estas clases activan Hover, Pressed y Focus.
const stateClass = { hover: 'pseudo-hover', pressed: 'pseudo-active', focus: 'pseudo-focus-visible' } as const
type State = 'enabled' | keyof typeof stateClass

const meta = preview.meta({
  component: Button,
  args: { label: 'Continuar', onClick: fn() },
  argTypes: {
    variant: { control: 'radio', options: ['primary', 'secondary'] },
    size: { control: 'radio', options: ['large', 'medium', 'small'] },
    // Desactivado no recibe el focus ni responde al ratón: con disabled, state no sale ni se aplica.
    state: { control: 'radio', options: ['enabled', 'hover', 'pressed', 'focus'], if: { arg: 'disabled', truthy: false } },
    disabled: { control: 'boolean' },
  } as object,
  parameters: {
    // El componente, centrado en el espacio blanco de su página.
    layout: 'centered',
    // Panel «Tokens»: el nombre en Figma de cada selector del CSS.
    tokens: {
      scope: '.btn',
      parts: { 'Área táctil': '::before', 'Texto oculto': '.btn__hidden-text', Contenedor: '.btn' },
      textPart: 'Label',
      variants: {
        Variant: { Primary: '.btn--primary', Secondary: '.btn--secondary' },
        Size: { Large: '', Medium: '.btn--medium', Small: '.btn--small' },
      },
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
    controls: { include: ['variant', 'size', 'state', 'label', 'hiddenText', 'disabled'] },
  },
  render: (args) => {
    const { state, className, ...props } = args as ButtonProps & { state?: State }
    const forced = state && state !== 'enabled' ? stateClass[state] : undefined
    return <Button {...props} className={[className, forced].filter(Boolean).join(' ')} />
  },
})

// --- Visibles en la barra lateral: una story por variante, con controles ---
// Los controles (variant, state, label, disabled…) permiten jugar con las propiedades de Figma.

export const Primary = meta.story({
  args: { variant: 'primary' },
})

export const Secondary = meta.story({
  args: { variant: 'secondary' },
})

// Ilustraciones fijas para la documentación: no comparten args con Primary, así que los
// controles de la tabla de props de arriba no las cambian.
export const VariantPrimary = meta.story({ tags: ['!dev'], args: { variant: 'primary' } })
export const VariantSecondary = meta.story({ tags: ['!dev'], args: { variant: 'secondary' } })

// Disabled no recibe el focus ni el click: se comprueba, no se muestra aparte.
// Los demás estados se ven en la sección Estados de la documentación.
export const Disabled = meta.story({
  tags: ['!dev'],
  args: { variant: 'primary', disabled: true },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Continuar' })
    await expect(button).toBeDisabled()
    // Disabled no recibe el focus: Tab se lo salta.
    await userEvent.tab()
    await expect(button).not.toHaveFocus()
  },
})

// --- Estados, para la sección Estados de la documentación (sin matriz: una fila por variante) ---

// Etiquetas de las filas de la documentación: la fuente de la documentación (Roboto), con el tamaño de body/md.
const labelStyle = {
  fontFamily: 'var(--doc-font-family)',
  fontSize: 'var(--doc-body-size)',
  fontWeight: 'var(--doc-body-weight)',
  lineHeight: 'var(--doc-body-line-height)',
} as const

const stateItems: { state: State; label: string }[] = [
  { state: 'enabled', label: 'Enabled' },
  { state: 'hover', label: 'Hover' },
  { state: 'pressed', label: 'Pressed' },
  { state: 'focus', label: 'Focus' },
]

const StatesRow = ({ variant, label }: { variant: 'primary' | 'secondary'; label: string }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-6)', alignItems: 'flex-end' }}>
    {[...stateItems, { state: 'disabled' as const, label: 'Disabled' }].map((item) => (
      <div key={item.state} style={{ display: 'grid', gap: 'var(--doc-space-2)', justifyItems: 'start' }}>
        <span style={labelStyle}>{item.label}</span>
        <Button
          label={label}
          variant={variant}
          disabled={item.state === 'disabled'}
          className={item.state === 'enabled' || item.state === 'disabled' ? undefined : stateClass[item.state]}
        />
      </div>
    ))}
  </div>
)

export const StatesPrimary = meta.story({
  tags: ['!dev'],
  render: () => <StatesRow variant="primary" label="Continuar" />,
})

export const StatesSecondary = meta.story({
  tags: ['!dev'],
  render: () => <StatesRow variant="secondary" label="Continuar" />,
})

// --- Tamaños, para la sección Tamaños de la documentación: Primary, los tres tamaños en una fila ---

export const Sizes = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-6)', alignItems: 'flex-end' }}>
      {(['large', 'medium', 'small'] as const).map((size) => (
        <Button key={size} label={size[0].toUpperCase() + size.slice(1)} variant="primary" size={size} />
      ))}
    </div>
  ),
})

// Alto visible de cada tamaño, igual que en Figma (size/control/*).
export const SizeHeights = meta.story({
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--doc-space-4)' }}>
      <Button {...args} size="large" label="Large" />
      <Button {...args} size="medium" label="Medium" />
      <Button {...args} size="small" label="Small" />
    </div>
  ),
  play: async ({ canvas }) => {
    const height = (name: string) => canvas.getByRole('button', { name }).getBoundingClientRect().height
    await expect(height('Large')).toBe(48)
    await expect(height('Medium')).toBe(40)
    await expect(height('Small')).toBe(32)
  },
})

// Small se ve de 32 px, pero su área táctil mide 44 px de alto.
export const TargetSizeSmall = meta.story({
  tags: ['!dev'],
  args: { size: 'small' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Continuar' })
    // El área táctil (::before) mide size/target-min de alto.
    await expect(getComputedStyle(button, '::before').blockSize).toBe('44px')
    // Lo que se ve sigue siendo size/control/xs.
    await expect(button.getBoundingClientRect().height).toBe(32)
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
})

// Todas las filas de teclado del contrato (Button.a11y.ts). Es un test: no sale en la barra lateral,
// las teclas se ven en la pestaña «Teclado».
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--doc-space-4)' }}>
      <Button variant="secondary" label="Volver" />
      <Button {...args} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const back = canvas.getByRole('button', { name: 'Volver' })
    const next = canvas.getByRole('button', { name: 'Continuar' })
    // Tab: lleva el focus al button.
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(next).toHaveFocus()
    // Shift + Tab: vuelve al elemento anterior.
    await userEvent.tab({ shift: true })
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(next).toHaveFocus()
    // Enter y Space lo activan.
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('[Space]')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
})

// --- Nombre accesible ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toBeVisible()
  },
})

export const HiddenText = meta.story({
  tags: ['!dev'],
  args: { hiddenText: 'con la reserva' },
  play: async ({ canvas }) => {
    // El texto oculto amplía el nombre, que sigue empezando por el label visible (WCAG 2.5.3).
    await expect(canvas.getByRole('button', { name: 'Continuar con la reserva' })).toBeVisible()
  },
})

// --- Contenido ---

export const LongLabel = meta.story({
  tags: ['!dev'],
  args: { label: 'Ver fechas disponibles para todas las habitaciones' },
})

// --- Ejemplos de Usage para la documentación ---

export const UsageDo = meta.story({
  tags: ['!dev'],
  args: { label: 'Ver fechas disponibles' },
})

export const UsageDont = meta.story({
  tags: ['!dev'],
  args: { label: 'CONTINUAR' },
})

// Lo que anuncia un lector de pantalla, con el lector virtual de Guidepup (roles y estados en inglés).
// No sustituye a las pruebas con lectores reales: están en manualChecks del contrato.
// Va al final del fichero: el lector instala su propio user-event en la página y, después, los
// tests que escriben en un campo con el de Storybook fallan.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  render: (args) => (
    <>
      <Button {...args} hiddenText="con la reserva" />
      <Button label="Guardar" disabled />
    </>
  ),
  play: async ({ args, canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      // Llegar: rol y nombre, con el texto oculto detrás del label.
      await expect(await virtual.lastSpokenPhrase()).toBe('button, Continuar con la reserva')
      await virtual.act()
      await expect(args.onClick).toHaveBeenCalledTimes(1)

      // Disabled se encuentra leyendo y se anuncia como no disponible.
      const disabled = 'button, Guardar, disabled'
      for (let i = 0; i < 6 && (await virtual.lastSpokenPhrase()) !== disabled; i++) await virtual.next()
      await expect(await virtual.lastSpokenPhrase()).toBe(disabled)
    } finally {
      await virtual.stop()
    }
  },
})
