import { useEffect, useRef } from 'react'
import preview from '../../../.storybook/preview'
import { expect, fn } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'
import { Button } from '../Button'
import { Select, type SelectProps } from './Select'
import { contract } from './Select.a11y'
// Las ilustraciones se ven en su propio marco (iframe), que no carga los tokens de la documentación.
import '../docs/doc-tokens.css'

type State = 'enabled' | 'focus'

/** Las edades de los menores, en dos grupos, como en la ficha del Occupancy selector. */
const AgeOptions = () => (
  <>
    <optgroup label="Bebés (de 0 a 23 meses)">
      <option value="0">Menos de 1 año</option>
      <option value="1">1 año</option>
    </optgroup>
    <optgroup label="Niños (de 2 a 17 años)">
      {Array.from({ length: 16 }, (_, i) => i + 2).map((age) => (
        <option key={age} value={age}>
          {age} años
        </option>
      ))}
    </optgroup>
  </>
)

// `state` no es una prop (Focus lo da el navegador): fuerza la pseudoclase del addon pseudo-states.
const Demo = ({ state = 'enabled', children: _children, ...props }: Omit<SelectProps, 'children'> & { children?: SelectProps['children']; state?: State }) => {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    root.current?.querySelector('select')?.classList.toggle('pseudo-focus-visible', state === 'focus')
  }, [state])
  return (
    <div ref={root} style={{ inlineSize: 'calc(var(--space-10) * 5 + var(--space-2))' }}>
      <Select {...props}>
        <AgeOptions />
      </Select>
    </div>
  )
}

const meta = preview.meta({
  component: Select,
  args: {
    label: 'Añadir menor (de 0 a 17 años)',
    helperText: 'Selecciona la edad que tendrá al final de la estancia.',
    children: <AgeOptions />,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    helperText: { control: 'text' },
    // Desactivado no recibe el focus ni responde al ratón: con disabled, state no sale ni se aplica.
    state: { control: 'radio', options: ['enabled', 'focus'], if: { arg: 'disabled', truthy: false } },
    disabled: { control: 'boolean' },
  } as object,
  parameters: {
    layout: 'centered',
    // Panel «Tokens»: el nombre en Figma de cada selector del CSS.
    tokens: {
      scope: '.select',
      parts: {
        Opciones: 'option',
        'Grupos de opciones': 'optgroup',
        Campo: '.select__control',
        Chevron: '.select__chevron',
        'Helper text': '.select__helper',
        Contenedor: '.select',
      },
    },
    // Pestaña «Teclado»: las teclas del contrato.
    keyboard: contract.keyboard,
    // Pestaña «Lector de pantalla»: pasos que se ejecutan con «Ejecutar la prueba».
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Siguiente', command: 'next' },
      ],
    },
    controls: { include: ['label', 'helperText', 'state', 'disabled'] },
  },
  render: (args) => <Demo {...(args as SelectProps & { state?: State })} />,
})

// El Select no tiene variantes visuales: una sola story con todos los controles.
export const Default = meta.story({})

// Todas las filas de teclado del contrato (Select.a11y.ts). Es un test: no sale en la barra lateral,
// las teclas se ven en la pestaña «Teclado».
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--doc-space-4)' }}>
      <Button variant="secondary" label="Volver" />
      <Demo {...(args as SelectProps)} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const back = canvas.getByRole('button', { name: 'Volver' })
    const select = canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })

    // Tab y Shift + Tab: el select es una parada del orden del focus.
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(select).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(select).toHaveFocus()

    // Arrow Up / Arrow Down, Enter / Space y Esc los da el <select> nativo (la lista es del sistema):
    // se comprueba que es nativo y que elegir una opción la aplica y lanza change.
    await expect(select.tagName).toBe('SELECT')
    await userEvent.selectOptions(select, '10')
    await expect(select).toHaveValue('10')
    await expect(args.onChange).toHaveBeenCalled()
    await expect(select).toHaveFocus()
  },
})

// --- Comprobaciones sin interés visual: salen de la barra lateral, el CI las ejecuta ---

export const AccessibleName = meta.story({
  tags: ['!dev'],
  play: async ({ canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })
    await expect(select).toHaveAccessibleDescription('Selecciona la edad que tendrá al final de la estancia.')
    await expect(select).toHaveValue('')
    await expect(canvas.getByRole('group', { name: 'Bebés (de 0 a 23 meses)' })).toBeInTheDocument()
  },
})

export const WithoutHelper = meta.story({
  tags: ['!dev'],
  args: { helperText: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).not.toHaveAttribute('aria-describedby')
  },
})

export const Disabled = meta.story({
  tags: ['!dev'],
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox', { name: 'Añadir menor (de 0 a 17 años)' })).toBeDisabled()
  },
})

// El campo mide como mínimo 48 px de alto (size/control/md).
export const TargetSize = meta.story({
  tags: ['!dev'],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox').getBoundingClientRect().height).toBeGreaterThanOrEqual(48)
  },
})

// --- Ilustración de la documentación: valores fijos, no cambian con los controles ---

const labelStyle = {
  fontFamily: 'var(--doc-font-family)',
  fontSize: 'var(--doc-body-size)',
  fontWeight: 'var(--doc-body-weight)',
  lineHeight: 'var(--doc-body-line-height)',
} as const

export const States = meta.story({
  tags: ['!dev'],
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--doc-space-8)', alignItems: 'flex-start' }}>
      {(
        [
          ['Enabled', {}],
          ['Focus', { state: 'focus' }],
          ['Disabled', { disabled: true }],
        ] as const
      ).map(([name, props]) => (
        <div key={name} style={{ display: 'grid', gap: 'var(--doc-space-2)' }}>
          <span style={labelStyle}>{name}</span>
          <Demo
            label="Añadir menor (de 0 a 17 años)"
            helperText="Selecciona la edad que tendrá al final de la estancia."
            {...props}
          />
        </div>
      ))}
    </div>
  ),
})

// Lo que anuncia un lector de pantalla, con el lector virtual de Guidepup (roles y estados en inglés).
// No sustituye a las pruebas con lectores reales: están en manualChecks del contrato.
// Va al final del fichero: el lector instala su propio user-event en la página y, después, los
// tests que escriben en un campo con el de Storybook fallan.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  render: (args) => (
    <>
      <Demo {...(args as SelectProps)} label="Añadir mascota" helperText={undefined} disabled />
      <Demo {...(args as SelectProps)} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      // El select desactivado se encuentra leyendo; Tab se lo salta.
      await expect(await virtual.lastSpokenPhrase()).toBe('combobox, Añadir mascota, has popup listbox, not expanded, disabled')

      // Llegar con Tab: rol, nombre y ayuda. El chevron no se anuncia.
      await virtual.press('Tab')
      await expect(await virtual.lastSpokenPhrase()).toBe(
        'combobox, Añadir menor (de 0 a 17 años), Selecciona la edad que tendrá al final de la estancia., has popup listbox, not expanded',
      )

      // Las opciones van en grupos con nombre.
      const lastGroup = 'group, Niños (de 2 a 17 años)'
      for (let i = 0; i < 20 && (await virtual.lastSpokenPhrase()) !== lastGroup; i++) await virtual.next()
      await expect(await virtual.lastSpokenPhrase()).toBe(lastGroup)
      await expect(await virtual.spokenPhraseLog()).toContain('group, Bebés (de 0 a 23 meses)')
    } finally {
      await virtual.stop()
    }
  },
})
