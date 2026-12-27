import preview from '../../../.storybook/preview'
import { expect } from 'storybook/test'

import {
  ColorPrimitives,
  ContrastBadge,
  ContrastPairs,
  FocusRingExample,
  MeasureScale,
  MotionScale,
  SemanticColors,
  Swatch,
  TypePrimitives,
  TypeStyles,
} from './DocBlocks'

// Bloques con los que se construye las páginas de «Fundamentos».
// No se muestran en la barra lateral (`!dev`), pero sus tests se siguen ejecutando.
const meta = preview.meta({
  component: Swatch,
  tags: ['!dev'],
})

export const ColorSwatch = meta.story({
  args: { name: 'red/600' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('#E6002C')).toBeVisible()
    await expect(canvas.getByText('var(--color-red-600)')).toBeVisible()
  },
})

export const TransparentSwatch = meta.story({
  args: { name: 'alpha/neutral-900-50' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('#222222 · 50%')).toBeVisible()
  },
})

export const Primitives = meta.story({
  render: () => <ColorPrimitives />,
})

export const ContrastPasses = meta.story({
  render: () => <ContrastBadge ratio={15.9} kind="text" against="bg/surface" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/AAA/)).toBeVisible()
  },
})

export const ContrastLargeTextOnly = meta.story({
  render: () => <ContrastBadge ratio={3.4} kind="text" against="bg/surface" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/AA grande/)).toBeVisible()
  },
})

export const ContrastFails = meta.story({
  render: () => <ContrastBadge ratio={1.4} kind="non-text" against="bg/surface" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/No cumple/)).toBeVisible()
  },
})

export const TextTokens = meta.story({
  render: () => <SemanticColors group="text" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Texto' })).toBeVisible()
    await expect(canvas.getByText('var(--color-text-primary)')).toBeVisible()
  },
})

export const FeedbackTokens = meta.story({
  render: () => <SemanticColors group="feedback" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Feedback' })).toBeVisible()
    await expect(canvas.getByText('var(--color-feedback-info-bg)')).toBeVisible()
  },
})

export const BadgeTokens = meta.story({
  render: () => <SemanticColors group="badge" />,
})

export const IconTokens = meta.story({
  render: () => <SemanticColors group="icon" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('rowheader', { name: 'icon/action-primary' })).toBeVisible()
    await expect(canvas.getByRole('rowheader', { name: 'icon/action-secondary' })).toBeVisible()
  },
})

export const TextContrast = meta.story({
  render: () => <ContrastPairs kind="text" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Texto' })).toBeVisible()
    await expect(canvas.getAllByText('Cumple AA')).toHaveLength(23)
    await expect(canvas.getByText('Exento')).toBeVisible()
    await expect(canvas.queryByText('No cumple')).toBeNull()
  },
  // Las muestras «Aa» enseñan también text/disabled, que está exento del contraste mínimo
  // (WCAG 1.4.3). El contraste de cada pareja se comprueba arriba, en la columna «Resultado».
  parameters: { a11y: { config: { rules: [{ id: 'color-contrast', selector: '*:not(.fd-pair)' }] } } },
})

export const NonTextContrast = meta.story({
  render: () => <ContrastPairs kind="non-text" />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText('Cumple AA')).toHaveLength(11)
    await expect(canvas.queryByText('No cumple')).toBeNull()
  },
})

export const FocusRing = meta.story({
  render: () => <FocusRingExample />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button')).toHaveFocus()
  },
})

export const SpaceScale = meta.story({
  render: () => <MeasureScale group="space" />,
})

export const RadiusScale = meta.story({
  render: () => <MeasureScale group="radius" />,
})

export const BorderWidthScale = meta.story({
  render: () => <MeasureScale group="border-width" />,
})

export const TargetScale = meta.story({
  render: () => <MeasureScale group="target" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Área táctil' })).toBeVisible()
    await expect(canvas.getByText('44 px')).toBeVisible()
  },
})

export const SizeScale = meta.story({
  render: () => <MeasureScale group="control" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('var(--size-control-md)')).toBeVisible()
  },
})

export const MotionDurations = meta.story({
  render: () => <MotionScale group="duration" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('var(--motion-duration-enter)')).toBeVisible()
    await expect(canvas.getByText('300 ms')).toBeVisible()
  },
})

export const MotionEasing = meta.story({
  render: () => <MotionScale group="easing" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('var(--motion-easing-standard)')).toBeVisible()
  },
})

export const TypographyPrimitives = meta.story({
  render: () => <TypePrimitives />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('var(--font-letter-spacing-neg-150)')).toBeVisible()
  },
})

export const TypographyStyles = meta.story({
  render: () => <TypeStyles />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'heading/md' })).toBeVisible()
    await expect(canvas.getByText('Open Sans SemiBold · 20/28 · -0.15px')).toBeVisible()
  },
})
