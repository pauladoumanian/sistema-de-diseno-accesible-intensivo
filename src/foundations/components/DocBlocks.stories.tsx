import preview from '../../../.storybook/preview'
import { expect } from 'storybook/test'

import {
  ColorPrimitives,
  ContrastBadge,
  FocusRingExample,
  MeasureScale,
  MotionScale,
  SemanticColors,
  Swatch,
  TypePrimitives,
  TypeStyles,
} from './DocBlocks'

// Bloques con los que se construye la página «Fundamentos».
// No se muestran en la barra lateral (`!dev`), pero sus tests se siguen ejecutando.
const meta = preview.meta({
  component: Swatch,
  tags: ['!dev'],
})

export const ColorSwatch = meta.story({
  args: { name: 'red/600' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('#E6002C')).toBeVisible()
    await expect(canvas.getByText('--color-red-600')).toBeVisible()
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
    await expect(canvas.getByText('--color-text-primary')).toBeVisible()
  },
})

export const FeedbackTokens = meta.story({
  render: () => <SemanticColors group="feedback" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Feedback' })).toBeVisible()
    await expect(canvas.getByText('--color-feedback-info-bg')).toBeVisible()
    await expect(canvas.queryAllByText(/No cumple/)).toHaveLength(0)
  },
})

export const BadgeTokens = meta.story({
  render: () => <SemanticColors group="badge" />,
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

export const SizeScale = meta.story({
  render: () => <MeasureScale group="size" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('--size-control-md')).toBeVisible()
  },
})

export const MotionDurations = meta.story({
  render: () => <MotionScale group="duration" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('--motion-duration-enter')).toBeVisible()
    await expect(canvas.getByText('300 ms')).toBeVisible()
  },
})

export const MotionEasing = meta.story({
  render: () => <MotionScale group="easing" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('--motion-easing-standard')).toBeVisible()
  },
})

export const TypographyPrimitives = meta.story({
  render: () => <TypePrimitives />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('--font-letter-spacing-neg-150')).toBeVisible()
  },
})

export const TypographyStyles = meta.story({
  render: () => <TypeStyles />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Estilos de texto' })).toBeVisible()
    await expect(canvas.getByText('Open Sans SemiBold · 20/28 · -0.15px')).toBeVisible()
  },
})
