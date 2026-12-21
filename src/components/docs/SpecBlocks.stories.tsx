import preview from '../../../.storybook/preview'
import { expect } from 'storybook/test'

import type { A11yContract } from './contract'
import {
  Anatomy,
  AriaTable,
  ContractList,
  ContrastTable,
  DoDont,
  KeyboardTable,
  MotionExample,
  PatternNote,
  StateMatrix,
  WcagTable,
} from './SpecBlocks'

// Bloques con los que se construye la documentación de cada componente.
// No se muestran en la barra lateral (`!dev`), pero sus tests se siguen ejecutando.

/** Contrato de ejemplo: solo para probar los bloques. */
const sample: A11yContract = {
  component: 'Ejemplo',
  pattern: { name: 'Disclosure (Show/Hide)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/' },
  element: '<button type="button" aria-expanded aria-controls>',
  accessibleName: 'El texto visible del trigger: «Ocupación».',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al trigger.', story: 'KeyboardTab' },
    { keys: 'Enter / Space', action: 'Abre o cierra el panel.', story: 'KeyboardEnter' },
    { keys: 'Shift + Tab', action: 'Vuelve al elemento anterior.', story: 'KeyboardShiftTab', optional: true },
  ],
  aria: [
    { attribute: 'aria-expanded', element: 'Trigger', value: 'true con el panel abierto, false cerrado' },
    { attribute: 'aria-controls', element: 'Trigger', value: 'id del panel' },
  ],
  focus: ['Al abrir, el focus se queda en el trigger.'],
  wcag: [{ criterion: '4.1.2 Name, Role, Value (A)', how: 'aria-expanded dice si el panel está abierto.' }],
  apgWarnings: ['Prueba el componente con lectores de pantalla táctiles antes de usarlo en producción.'],
  figmaDifferences: [],
  manualChecks: ['VoiceOver anuncia «Ocupación, contraído, button».', 'Con zoom al 400 % no hay scroll horizontal.'],
}

/** Un button cualquiera para llenar los ejemplos. */
const DemoButton = ({ children = 'Continuar' }: { children?: string }) => (
  <button type="button" className="fd-focus-demo__button">
    {children}
  </button>
)

const meta = preview.meta({
  component: KeyboardTable,
  tags: ['!dev'],
  args: { contract: sample },
})

export const Keyboard = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Teclado de Ejemplo' })).toBeVisible()
    await expect(canvas.getByText('Opcional en la APG')).toBeVisible()
    await expect(canvas.getAllByText('Shift')).toHaveLength(1)
  },
})

export const KeyboardEmpty = meta.story({
  args: { contract: { ...sample, keyboard: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No recibe el focus/)).toBeVisible()
  },
})

export const Pattern = meta.story({
  render: () => <PatternNote contract={sample} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Disclosure (Show/Hide)' })).toHaveAttribute(
      'href',
      sample.pattern?.url,
    )
    await expect(canvas.getByText('Avisos de la APG')).toBeVisible()
  },
})

export const NoPattern = meta.story({
  render: () => (
    <PatternNote
      contract={{ ...sample, pattern: null, noPatternReason: 'No es interactivo.', apgWarnings: [] }}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Sin patrón APG/)).toBeVisible()
  },
})

export const Aria = meta.story({
  render: () => <AriaTable contract={sample} />,
})

export const Wcag = meta.story({
  render: () => <WcagTable contract={sample} />,
})

export const ManualChecks = meta.story({
  render: () => <ContractList contract={sample} list="manualChecks" />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
})

export const Contrast = meta.story({
  render: () => (
    <ContrastTable
      rows={[
        { part: 'Label · Enabled', foreground: 'text/primary', background: 'bg/surface', kind: 'text' },
        { part: 'Borde · Enabled', foreground: 'border/strong', background: 'bg/surface', kind: 'non-text' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByText(/No cumple/)).toHaveLength(0)
  },
})

export const Matrix = meta.story({
  render: () => (
    <StateMatrix
      caption="Ejemplo: variantes y estados"
      columns={[
        { key: 'enabled', label: 'Enabled' },
        { key: 'hover', label: 'Hover' },
        { key: 'focus', label: 'Focus' },
      ]}
      rows={[{ label: 'Primary', render: () => <DemoButton /> }]}
    />
  ),
  globals: { pseudo: { hover: '[data-cell="hover"] button', focusVisible: '[data-cell="focus"] button' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Ejemplo: variantes y estados' })).toBeVisible()
    await expect(canvas.getByRole('columnheader', { name: 'Hover' })).toBeVisible()
  },
})

export const AnatomyParts = meta.story({
  render: () => (
    <Anatomy
      parts={[
        { name: 'Label', description: 'Texto en body/md-strong.' },
        { name: 'Anillo de focus', description: '2 px de border/focus separado 2 px.' },
      ]}
    >
      <DemoButton />
    </Anatomy>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
})

export const Usage = meta.story({
  render: () => (
    <DoDont
      doExample={<DemoButton />}
      doText="Una sola acción principal por vista."
      dontExample={<DemoButton>CONTINUAR</DemoButton>}
      dontText="No escribas el label en mayúsculas: se lee peor."
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Haz')).toBeVisible()
    await expect(canvas.getByText('No hagas')).toBeVisible()
  },
})

export const Motion = meta.story({
  render: () => (
    <MotionExample
      title="Ejemplo breakpoint XL @ 1280 px"
      storyId="componentes-drawer--animation"
      width={1280}
      height={720}
      direction="horizontal"
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Ejemplo breakpoint XL @ 1280 px')).toBeVisible()
    await expect(canvas.getByTitle(/pulsa «Abrir drawer»/)).toBeVisible()
  },
})
