import { useEffect, useRef, useState } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn, waitFor } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'
import { Button } from '../Button'
import { SpinButton, type SpinButtonProps } from './SpinButton'
import { contract } from './SpinButton.a11y'
// Las ilustraciones se ven en su propio marco (iframe), que no carga los tokens de la documentación.
import '../docs/doc-tokens.css'

type State = 'enabled' | 'hover' | 'focus'

// El Spin button lleva su valor aquí, como lo llevaría quien lo usa. `state` no es una prop del
// componente (Hover y Focus los da el navegador): fuerza las pseudoclases del addon
// pseudo-states en el button de sumar y en el campo.
type DemoProps = SpinButtonProps & { state?: State }

const Demo = ({ state = 'enabled', value, onValueChange, ...props }: DemoProps) => {
  const [current, setCurrent] = useState(value ?? props.defaultValue ?? props.min ?? 0)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const increase = root.current?.querySelector('.spin-button__button--increase')
    const input = root.current?.querySelector('.spin-button__input')
    increase?.classList.toggle('pseudo-hover', state === 'hover')
    input?.classList.toggle('pseudo-focus-visible', state === 'focus')
  }, [state])
  return (
    <div ref={root}>
      <SpinButton
        {...props}
        value={current}
        onValueChange={(next) => {
          setCurrent(next)
          onValueChange?.(next)
        }}
      />
    </div>
  )
}

const meta = preview.meta({
  component: SpinButton,
  args: { label: 'Adultos', value: 2, min: 0, max: 8, step: 1, onValueChange: fn() },
  argTypes: {
    label: { control: 'text' },
    value: { control: 'number' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    largeStep: { control: 'number' },
    // Desactivado no recibe el focus ni responde al ratón: con disabled, state no sale ni se aplica.
    state: { control: 'radio', options: ['enabled', 'hover', 'focus'], if: { arg: 'disabled', truthy: false } },
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  } as object,
  parameters: {
    layout: 'centered', // el componente, centrado en el espacio blanco de su página
    // Panel «Tokens»: el nombre en Figma de cada selector del CSS.
    tokens: {
      scope: '.spin-button',
      parts: {
        Control: '.spin-button__control',
        Valor: '.spin-button__input',
        'Botones − y +': '.spin-button__button',
        'Círculo de los botones': '.spin-button__circle',
        'Icono de los botones': '.spin-button__icon',
        'Mensaje de error': '.spin-button__error',
        'Texto oculto': '.spin-button__status',
        Contenedor: '.spin-button',
      },
      states: { Error: '.spin-button--error' },
    },
    // Pestaña «Teclado»: las teclas del contrato.
    keyboard: contract.keyboard,
    // Pestaña «Lector de pantalla»: pasos que se ejecutan con «Ejecutar la prueba».
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Siguiente', command: 'next' },
        { label: 'Siguiente', command: 'next' },
      ],
    },
    controls: { include: ['label', 'value', 'min', 'max', 'step', 'largeStep', 'state', 'error', 'disabled', 'readOnly'] },
  },
  // Al cambiar el valor desde los controles se vuelve a montar con ese valor inicial.
  render: (args) => <Demo key={`${args.value}-${args.min}-${args.max}`} {...(args as DemoProps)} />,
})

// El Spin button no tiene variantes visuales: una sola story con todos los controles.
export const Default = meta.story({})

// Todas las filas de teclado del contrato (SpinButton.a11y.ts). Es un test: no sale en la barra lateral,
// las teclas se ven en la pestaña «Teclado».
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--doc-space-4)' }}>
      <Button variant="secondary" label="Volver" />
      <Demo {...(args as DemoProps)} />
      <Button variant="secondary" label="Siguiente" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const back = canvas.getByRole('button', { name: 'Volver' })
    const next = canvas.getByRole('button', { name: 'Siguiente' })
    const field = canvas.getByRole('spinbutton', { name: 'Adultos' })
    const decrease = canvas.getByRole('button', { name: 'Disminuir Adultos' })
    const increase = canvas.getByRole('button', { name: 'Aumentar Adultos' })
    const now = () => field.getAttribute('aria-valuenow')

    // Tab y Shift + Tab: el campo es la única parada; los buttons − y + no entran en el orden.
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(field).toHaveFocus()
    await expect(now()).toBe('2')
    await userEvent.tab({ shift: true })
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(field).toHaveFocus()
    await expect(decrease).toHaveAttribute('tabindex', '-1')
    await expect(increase).toHaveAttribute('tabindex', '-1')

    // Arrow Up / Arrow Down: un paso.
    await userEvent.keyboard('{ArrowUp}')
    await expect(now()).toBe('3')
    await userEvent.keyboard('{ArrowDown}')
    await expect(now()).toBe('2')

    // Home y End: al mínimo y al máximo; en el límite no pasa nada y el button se marca.
    await userEvent.keyboard('{Home}')
    await expect(now()).toBe('0')
    await userEvent.keyboard('{ArrowDown}')
    await expect(now()).toBe('0')
    await expect(decrease).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{End}')
    await expect(now()).toBe('8')
    await userEvent.keyboard('{ArrowUp}')
    await expect(now()).toBe('8')
    await expect(increase).toHaveAttribute('aria-disabled', 'true')

    // Page Down y Page Up (opcionales en la APG): un paso grande, de cinco.
    await userEvent.keyboard('{PageDown}')
    await expect(now()).toBe('3')
    await userEvent.keyboard('{PageUp}')
    await expect(now()).toBe('8')

    // El focus se queda en el campo todo el rato, y Tab sale al siguiente control.
    await expect(field).toHaveFocus()
    await userEvent.tab()
    await expect(next).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(field).toHaveFocus()
  },
})

// --- Comprobaciones sin interés visual: salen de la barra lateral, el CI las ejecuta ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const field = canvas.getByRole('spinbutton', { name: 'Adultos' })
    await expect(field).toHaveAttribute('aria-valuenow', '2')
    await expect(field).toHaveAttribute('aria-valuemin', '0')
    await expect(field).toHaveAttribute('aria-valuemax', '8')
    await expect(canvas.getByRole('button', { name: 'Disminuir Adultos' })).toHaveAttribute('aria-controls', field.id)
    await expect(canvas.getByRole('button', { name: 'Aumentar Adultos' })).toHaveAttribute('aria-controls', field.id)
  },
})

export const CustomButtonNames = meta.story({
  tags: ['!dev'],
  args: { decreaseLabel: 'Quitar adulto', increaseLabel: 'Añadir adulto', valueText: '2 adultos' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Quitar adulto' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Añadir adulto' })).toBeVisible()
    await expect(canvas.getByRole('spinbutton', { name: 'Adultos' })).toHaveAttribute('aria-valuetext', '2 adultos')
  },
})

// Los buttons − y + cambian el valor, se anuncia el valor nuevo y en el límite no hacen nada.
export const Buttons = meta.story({
  tags: ['!dev'],
  args: { value: 7 },
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('spinbutton', { name: 'Adultos' })
    const increase = canvas.getByRole('button', { name: 'Aumentar Adultos' })
    await userEvent.click(increase)
    await expect(field).toHaveAttribute('aria-valuenow', '8')
    await expect(canvas.getByRole('status')).toHaveTextContent('8')
    await expect(increase).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(increase)
    await expect(field).toHaveAttribute('aria-valuenow', '8')
    await userEvent.click(canvas.getByRole('button', { name: 'Disminuir Adultos' }))
    await expect(field).toHaveAttribute('aria-valuenow', '7')
  },
})

// Escribir un valor: el válido se aplica al momento; el que se sale del rango marca aria-invalid
// y, al salir del campo, se corrige al límite más cercano.
export const TypedValue = meta.story({
  tags: ['!dev'],
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole('spinbutton', { name: 'Adultos' })
    await userEvent.clear(field)
    await userEvent.type(field, '5')
    await expect(field).toHaveAttribute('aria-valuenow', '5')
    await userEvent.clear(field)
    await userEvent.type(field, '99')
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await userEvent.tab()
    await expect(field).toHaveAttribute('aria-valuenow', '8')
    await expect(field).not.toHaveAttribute('aria-invalid')
  },
})

export const ErrorState = meta.story({
  name: 'Error',
  tags: ['!dev'],
  // El valor 0 es válido para el campo (mínimo 0), pero la reserva necesita al menos 1 adulto.
  args: { value: 0, error: 'Mínimo 1 adulto.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('spinbutton', { name: 'Adultos' })
    await expect(field).toHaveAttribute('aria-invalid', 'true')
    await expect(field).toHaveAttribute('aria-errormessage', canvas.getByText('Mínimo 1 adulto.').id)
  },
})

export const Disabled = meta.story({
  tags: ['!dev'],
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('spinbutton', { name: 'Adultos' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Disminuir Adultos' })).toBeDisabled()
    await expect(canvas.getByRole('button', { name: 'Aumentar Adultos' })).toBeDisabled()
  },
})

// Cada button mide 44 × 44 px (size/target-min), aunque el círculo se vea de 32 px.
export const TargetSize = meta.story({
  tags: ['!dev'],
  play: async ({ canvas }) => {
    for (const name of ['Disminuir Adultos', 'Aumentar Adultos']) {
      const box = canvas.getByRole('button', { name }).getBoundingClientRect()
      await expect(box.width).toBe(44)
      await expect(box.height).toBe(44)
    }
  },
})

// --- Ilustraciones de la documentación: valores fijos, no cambian con los controles ---

const labelStyle = {
  fontFamily: 'var(--doc-font-family)',
  fontSize: 'var(--doc-body-size)',
  fontWeight: 'var(--doc-body-weight)',
  lineHeight: 'var(--doc-body-line-height)',
} as const

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div style={{ display: 'grid', gap: 'var(--doc-space-2)', justifyItems: 'start' }}>
    <span style={labelStyle}>{label}</span>
    {children}
  </div>
)

// Límites: el − se desactiva en el mínimo y el + en el máximo.
export const Limits = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-8)', alignItems: 'flex-end' }}>
      <Row label="Enabled (sin restricción)">
        <Demo label="Adultos" value={2} min={0} max={8} />
      </Row>
      <Row label="Enabled (límite inferior)">
        <Demo label="Adultos" value={0} min={0} max={8} />
      </Row>
      <Row label="Enabled (límite superior)">
        <Demo label="Adultos" value={8} min={0} max={8} />
      </Row>
    </div>
  ),
})

// Estados de interacción y feedback: Enabled, Hover, Focus, Error y Disabled.
export const States = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-8)', alignItems: 'flex-start' }}>
      <Row label="Enabled">
        <Demo label="Adultos" value={2} min={0} max={8} />
      </Row>
      <Row label="Hover">
        <Demo label="Adultos" value={2} min={0} max={8} state="hover" />
      </Row>
      <Row label="Focus">
        <Demo label="Adultos" value={2} min={0} max={8} state="focus" />
      </Row>
      <Row label="Error">
        <Demo label="Adultos" value={0} min={0} max={8} error="Mínimo 1 adulto." />
      </Row>
      <Row label="Disabled">
        <Demo label="Adultos" value={2} min={0} max={8} disabled />
      </Row>
    </div>
  ),
})

// Ejemplos de Usage.
export const UsageDo = meta.story({
  tags: ['!dev'],
  render: () => <Demo label="Adultos" value={2} min={0} max={8} />,
})

export const UsageDont = meta.story({
  tags: ['!dev'],
  // Ejemplo de lo que no se hace: un rango muy amplio, donde conviene un campo de texto o un slider.
  render: () => <Demo label="Año de nacimiento" value={1990} min={1900} max={2026} />,
})

// Lo que anuncia un lector de pantalla, con el lector virtual de Guidepup (roles y estados en inglés).
// No sustituye a las pruebas con lectores reales: están en manualChecks del contrato.
// Va al final del fichero: el lector instala su propio user-event en la página y, después, los
// tests que escriben en un campo con el de Storybook fallan.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  args: { value: 7 },
  play: async ({ canvas, canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      // Llegar con Tab: rol, nombre, límites y valor.
      await virtual.press('Tab')
      await expect(await virtual.lastSpokenPhrase()).toBe('spinbutton, Adultos, max value 8, min value 0, 7')

      // Arrow Down: se anuncia el valor nuevo en el campo.
      await virtual.press('ArrowDown')
      await waitFor(async () => expect(await virtual.lastSpokenPhrase()).toBe('spinbutton, Adultos, max value 8, min value 0, 6'))
      await virtual.press('ArrowUp')
      await waitFor(async () => expect(await virtual.lastSpokenPhrase()).toBe('spinbutton, Adultos, max value 8, min value 0, 7'))

      // Button +: el valor se anuncia sin mover el cursor y, en el máximo, el button no está disponible.
      await virtual.next()
      await expect(await virtual.lastSpokenPhrase()).toContain('button, Aumentar Adultos')
      await virtual.clearSpokenPhraseLog()
      await virtual.act()
      await waitFor(async () => expect(await virtual.spokenPhraseLog()).toContain('polite: 8'))
      await expect(canvas.getByRole('spinbutton', { name: 'Adultos' })).toHaveAttribute('aria-valuenow', '8')
      await virtual.previous()
      await virtual.next()
      await expect(await virtual.lastSpokenPhrase()).toMatch(/^button, Aumentar Adultos.*disabled$/)
    } finally {
      await virtual.stop()
    }
  },
})

// El error: el campo se anuncia como no válido y el mensaje se lee como aviso.
export const ScreenReaderError = meta.story({
  tags: ['!dev'],
  args: { value: 0, error: 'Mínimo 1 adulto.' },
  play: async ({ canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      await virtual.press('Tab')
      await expect(await virtual.lastSpokenPhrase()).toMatch(/^spinbutton, Adultos.*invalid/)
      for (let i = 0; i < 4; i++) await virtual.next()
      const log = await virtual.spokenPhraseLog()
      await expect(log).toContain('alert')
      await expect(log).toContain('Mínimo 1 adulto.')
    } finally {
      await virtual.stop()
    }
  },
})
