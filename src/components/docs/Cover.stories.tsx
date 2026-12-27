import preview from '../../../.storybook/preview'
import { expect } from 'storybook/test'

import { ComponentCards, CoverHero, FoundationCards } from './Cover'

// Bloques de la portada. No se muestran en la barra lateral (`!dev`), pero sus tests se ejecutan.
const meta = preview.meta({
  component: CoverHero,
  tags: ['!dev'],
})

export const Hero = meta.story({
  args: {
    title: 'Sistema de Diseño Accesible',
    lead: 'Los fundamentos y los componentes de Escapalia.',
    figma: 'https://www.figma.com/design/iQsVtsnywiehO4ZO0g0xSk/',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Sistema de Diseño Accesible' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: 'Escapalia' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: /Archivo de Figma/ })).toBeVisible()
  },
})

/** Las muestras son componentes de verdad, pero no se puede llegar a ellos: solo hay un enlace por tarjeta. */
export const Components = meta.story({
  args: Hero.composed.args,
  render: () => (
    <>
      <h2>Componentes</h2>
      <ComponentCards />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const links = canvas.getAllByRole('link')
    await expect(links.map((link) => link.textContent)).toEqual([
      'Button',
      'Drawer',
      'Occupancy selector',
      'Select',
      'Spin button',
    ])
    // El teclado simulado de los tests no entiende `inert`: se comprueba que cada muestra lo lleva.
    for (const control of canvasElement.querySelectorAll('button, select, [role="spinbutton"]')) {
      await expect(control.closest('[inert]')).not.toBeNull()
    }
  },
})

export const Foundations = meta.story({
  args: Hero.composed.args,
  render: () => (
    <>
      <h2>Fundamentos</h2>
      <FoundationCards />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(6)
    await expect(canvas.getByRole('link', { name: 'Color' })).toHaveAttribute(
      'href',
      './?path=/docs/fundamentos-color-semanticos--docs',
    )
  },
})
