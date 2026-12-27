// Bloques de la portada de Storybook (src/foundations/Inicio.mdx). No es una ficha de Figma: es documentación.
// Los estilos están en cover.css y usan los tokens de la documentación (--doc-*).
import type { ReactNode } from 'react'
import { Button } from '../Button'
import { DrawerPreview } from '../Drawer/Drawer'
import { OccupancySelector } from '../OccupancySelector'
import { Select } from '../Select'
import { SpinButton } from '../SpinButton'
import { DocLinks } from './SpecBlocks'
import './doc-tokens.css'
import './cover.css'

export type CoverHeroProps = {
  /** Título de la página (h1). */
  title: string
  /** Qué es el sistema, en una o dos frases. */
  lead: string
  /** Enlace al archivo de Figma. */
  figma: string
}

/** Cabecera de la portada: logo de Escapalia, título, descripción y enlace a Figma. */
export const CoverHero = ({ title, lead, figma }: CoverHeroProps) => (
  <div className="cv-hero">
    <img className="cv-hero__logo" src="./escapalia.svg" alt="Escapalia" />
    <h1 className="cv-hero__title">{title}</h1>
    <p className="cv-hero__lead">{lead}</p>
    <DocLinks figma={figma} figmaLabel="Archivo de Figma" />
  </div>
)

export type CoverCard = {
  name: string
  description: string
  /** Id de la página de Storybook: «componentes-button--docs». */
  docsId: string
  /** Componente de verdad que se enseña en la tarjeta. No se puede usar: es solo la imagen. */
  preview?: ReactNode
}

/** Tarjetas con enlace a una página de Storybook. Toda la tarjeta se puede pulsar. */
export const CoverCards = ({ items }: { items: CoverCard[] }) => (
  <ul className="cv-cards">
    {items.map(({ name, description, docsId, preview }) => (
      <li key={docsId} className="cv-card">
        <div className="cv-card__text">
          <h3 className="cv-card__title">
            {/* La página va dentro de un iframe: _top la abre en Storybook, con su barra lateral. */}
            <a className="cv-card__link" href={`./?path=/docs/${docsId}`} target="_top">
              {name}
            </a>
          </h3>
          <p className="cv-card__description">{description}</p>
        </div>
        {preview && (
          <div className="cv-card__preview" inert>
            <div className="cv-card__sample">{preview}</div>
          </div>
        )}
      </li>
    ))}
  </ul>
)

/** Una tarjeta por componente del sistema. Al crear un componente nuevo, añádelo aquí. */
export const ComponentCards = () => (
  <CoverCards
    items={[
      {
        name: 'Button',
        description: 'Lanza una acción.',
        docsId: 'componentes-button--docs',
        preview: <Button label="Continuar" />,
      },
      {
        name: 'Drawer',
        description: 'Panel modal para ampliar contenido o llevar un proceso sin salir de la página.',
        docsId: 'componentes-drawer--docs',
        preview: (
          <DrawerPreview title="Disponibilidad">
            <Button label="Aplicar" />
          </DrawerPreview>
        ),
      },
      {
        name: 'Occupancy selector',
        description: 'Elige cuántas personas viajan y cuántas habitaciones necesitan.',
        docsId: 'componentes-occupancyselector--docs',
        preview: <OccupancySelector />,
      },
      {
        name: 'Select',
        description: 'Elige una opción de una lista corta.',
        docsId: 'componentes-select--docs',
        preview: (
          <Select label="Edad del menor">
            <option>8 años</option>
          </Select>
        ),
      },
      {
        name: 'Spin button',
        description: 'Aumenta o disminuye un número sin escribirlo.',
        docsId: 'componentes-spinbutton--docs',
        preview: <SpinButton label="Adultos" defaultValue={2} min={1} max={8} />,
      },
    ]}
  />
)

/** Las páginas de Fundamentos, agrupadas por tema. */
export const FoundationCards = () => (
  <CoverCards
    items={[
      { name: 'Introducción', description: 'Cómo funciona el sistema y sus reglas.', docsId: 'fundamentos-introduccion--docs' },
      { name: 'Color', description: 'Qué color usar en cada caso.', docsId: 'fundamentos-color-semanticos--docs' },
      { name: 'Contraste y focus', description: 'Qué parejas de color cumplen y cómo se ve el focus.', docsId: 'fundamentos-color-accesibilidad--docs' },
      { name: 'Tipografía', description: 'Los estilos de texto y su función.', docsId: 'fundamentos-tipografia-semanticos--docs' },
      { name: 'Espaciado', description: 'La escala de separaciones.', docsId: 'fundamentos-espaciado--docs' },
      { name: 'Movimiento', description: 'Duraciones y curvas de las animaciones.', docsId: 'fundamentos-movimiento--docs' },
    ]}
  />
)
