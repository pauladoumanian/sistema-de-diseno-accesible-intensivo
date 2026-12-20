import preview from '../../../.storybook/preview'
import { expect, fn } from 'storybook/test'
import { StateMatrix } from '../docs/SpecBlocks'
import { Button } from './Button'

const meta = preview.meta({
  component: Button,
  args: { label: 'Continuar', onClick: fn() },
})

// --- Visibles en la barra lateral: una story por variante (con controles) y el teclado ---
// La variante la da la story, así que su control no se muestra.

export const Primary = meta.story({
  args: { variant: 'primary' },
  argTypes: { variant: { control: false } },
})

export const Secondary = meta.story({
  args: { variant: 'secondary' },
  argTypes: { variant: { control: false } },
})

// Disabled no recibe el focus ni el click: se comprueba, no se muestra aparte.
// Los demás estados se ven en Variants (solo documentación).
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

// --- La matriz de Figma (Variant × State) en una sola story ---

const states = [
  { key: 'enabled', label: 'Enabled' },
  { key: 'hover', label: 'Hover' },
  { key: 'pressed', label: 'Pressed' },
  { key: 'focus', label: 'Focus' },
  { key: 'disabled', label: 'Disabled' },
]

export const Variants = meta.story({
  tags: ['!dev'],
  render: (args) => (
    <StateMatrix
      caption="Button: variantes y estados"
      columns={states}
      rows={(['primary', 'secondary'] as const).map((variant) => ({
        label: variant === 'primary' ? 'Primary' : 'Secondary',
        render: (state) => <Button {...args} variant={variant} disabled={state === 'disabled'} />,
      }))}
    />
  ),
  globals: {
    pseudo: {
      hover: '[data-cell="hover"] button',
      active: '[data-cell="pressed"] button',
      focusVisible: '[data-cell="focus"] button',
    },
  },
})

// --- Teclado: una story por fila del contrato (Button.a11y.ts) ---

export const KeyboardTab = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus()
  },
})

export const KeyboardShiftTab = meta.story({
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
      <Button variant="secondary" label="Volver" />
      <Button {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(canvas.getByRole('button', { name: 'Volver' })).toHaveFocus()
  },
})

export const KeyboardEnterSpace = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus()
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
