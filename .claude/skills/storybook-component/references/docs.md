# Documentación del componente

Cada componente tiene una página `<Nombre>.mdx` con su especificación. Reproduce la ficha de Figma, en el mismo orden y con los mismos títulos, para que quien pase de Figma a Storybook encuentre lo mismo en el mismo sitio. Encima añade lo que solo existe en código: la API, la tabla ARIA, los criterios WCAG y las pruebas manuales.

## Reglas

- **Una página MDX por componente**, junto a sus stories, con `<Meta of={Stories} />`. No uses autodocs para estos componentes: la página es la MDX.
- **Todo lo que se ve es el componente de verdad**: `<Canvas of={…}>` o los bloques con instancias reales. Nada de capturas.
- **Las tablas de teclado y de ARIA salen del contrato** (`<KeyboardTable contract={contract} />`). No las copies a mano: así la documentación y los tests no se separan.
- **Los contrastes se calculan** con `<ContrastTable>` a partir de los tokens, no se escriben.
- **Textos**: títulos de sección en inglés, como en la ficha (Variants, Anatomy, Usage, Accessibility & code); el resto en español, con las reglas de [redaccion.md](../../figma-component/references/redaccion.md). Los textos salen de la ficha de Figma: no los reescribas si no hace falta.
- **La página también tiene que ser accesible**: un solo `#`, niveles de título sin saltos, tablas con `caption` (los bloques ya lo llevan), enlaces que dicen adónde van.
- **Solo tokens** también aquí. Los bloques compartidos están en `src/components/docs/SpecBlocks.tsx`, con sus estilos en `spec.css` y sus stories. Si hace falta un bloque nuevo, añádelo ahí con su story (`tags: ['!dev']`), no en la MDX de un componente.

## Bloques disponibles

| Bloque | Sección | Qué enseña |
|---|---|---|
| `StateMatrix` | Variants | La matriz de variantes y estados, una instancia por celda. Cada celda lleva `data-cell` para apuntarle con `globals.pseudo`. Con más de `maxColumns` columnas (3 por defecto) se parte en varias tablas, como en la ficha de Figma: bájalo si las piezas son anchas. |
| `Anatomy` | Anatomy | El componente en su estado más completo y la leyenda numerada de sus partes. |
| `DoDont` | Usage | La pareja de tarjetas Do y Don't, con el escenario real. |
| `PatternNote` | Accessibility & code | El patrón APG con su enlace, el elemento HTML y los avisos de la APG. |
| `KeyboardTable` | Accessibility & code | Las teclas del contrato, con su acción y la story que las prueba. |
| `AriaTable` | Accessibility & code | Roles, estados y propiedades ARIA del contrato. |
| `ContrastTable` | Accessibility & code | Los contrastes de cada parte en cada estado, calculados con los tokens. |
| `WcagTable` | Accessibility & code | Los criterios WCAG y cómo se cumplen. |
| `ContractList` | Accessibility & code | Las listas del contrato: `focus`, `figmaDifferences` y `manualChecks` (estas, como casillas). |

De Storybook se usan `Meta`, `Canvas`, `Controls`, `ArgTypes` y `Source` (`@storybook/addon-docs/blocks`).

## Plantilla

```mdx
import { ArgTypes, Canvas, Controls, Meta, Source } from '@storybook/addon-docs/blocks'
import * as ButtonStories from './Button.stories'
import { contract } from './Button.a11y'
import {
  Anatomy, AriaTable, ContractList, ContrastTable, DoDont,
  KeyboardTable, PatternNote, WcagTable,
} from '../docs/SpecBlocks'
import { Button } from './Button'

<Meta of={ButtonStories} />

# Button

{/* Cabecera: la descripción de la ficha de Figma. */}
Lanza la acción principal de una vista: continuar, aplicar, ver disponibilidad.
Si lleva a otra página, usa un enlace.

[Ficha en Figma](https://www.figma.com/design/iQsVtsnywiehO4ZO0g0xSk/?node-id=2081-39045) ·
[Patrón APG: Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)

<Canvas of={ButtonStories.Playground} />
<Controls of={ButtonStories.Playground} />

## Variants

Una variante, Primary, en cinco estados. Propiedades: Variant y Label.

<Canvas of={ButtonStories.Variants} />

## Anatomy

<Anatomy parts={[
  { name: 'Container', description: '48 px de alto: el touch target supera los 44 × 44 px. Fondo bg/action.' },
  { name: 'Label', description: 'Estilo body/md-strong. Dice la acción con un verbo.' },
  { name: 'Focus ring', description: '2 px de border/focus separados 2 px. Solo aparece con teclado.' },
]}>
  <Button label="Continuar" />
</Anatomy>

## Usage

<DoDont
  doExample={<Button label="Continuar" />}
  doText="Una sola acción principal por vista, con un verbo que diga lo que pasa al pulsar."
  dontExample={<Button label="CONTINUAR" />}
  dontText="No escribas el label en mayúsculas: se lee peor, sobre todo con dislexia o baja visión."
/>

## Accessibility & code

<PatternNote contract={contract} />

### Accessible name

{contract.accessibleName}

### Keyboard

<KeyboardTable contract={contract} />

### States

<ContrastTable rows={[
  { part: 'Label · Enabled', foreground: 'text/inverse', background: 'bg/action', kind: 'text' },
  { part: 'Label · Hover', foreground: 'text/inverse', background: 'bg/action-hover', kind: 'text' },
  { part: 'Focus ring', foreground: 'border/focus', background: 'bg/surface', kind: 'non-text' },
]} />

#### Focus

<ContractList contract={contract} list="focus" />

### ARIA

<AriaTable contract={contract} />

### WCAG

<WcagTable contract={contract} />

### Code

<Source language="html" code={`<button type="button">Continuar</button>`} />

Usa el elemento `<button>` nativo: ya tiene el rol, el focus y Enter y Space. Con otro
elemento habría que programarlos a mano.

### Pruebas manuales

Lo que axe y los tests no comprueban. Repásalo antes de dar el componente por bueno.

<ContractList contract={contract} list="manualChecks" />

## API

<ArgTypes of={ButtonStories} />
```

- Si hay diferencias con Figma ya decididas, añade `### Decisiones` en Accessibility & code con `<ContractList contract={contract} list="figmaDifferences" />`.
- En un componente compuesto, añade entre Variants y Anatomy una subsección `###` por pieza, con su matriz, como en la ficha.
- Los nombres de los tokens se escriben como en Figma, sin el prefijo `color/`: «bg/action».
