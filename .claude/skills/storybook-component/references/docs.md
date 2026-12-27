# Documentación del componente

Cada componente tiene una página `<Nombre>.mdx` con su especificación. Reproduce la ficha de Figma, en el mismo orden y con los mismos títulos, para que quien pase de Figma a Storybook encuentre lo mismo en el mismo sitio. Encima añade lo que solo existe en código: los controles para jugar con las props, la tabla ARIA, los criterios WCAG y las pruebas manuales. No hay sección API: la tabla de props de arriba hace de API.

## Reglas

- **Una página MDX por componente**, junto a sus stories, con `<Meta of={Stories} />`. No uses autodocs para estos componentes: la página es la MDX.
- **Todo lo que se ve es el componente de verdad**: `<Canvas of={…}>` o los bloques con instancias reales. Nada de capturas.
- **Las tablas de teclado y de ARIA salen del contrato** (`<KeyboardTable contract={contract} />`). No las copies a mano: así la documentación y los tests no se separan.
- **Los contrastes se calculan** con `<ContrastTable>` a partir de los tokens, no se escriben.
- **Textos**: todos los títulos en castellano, como en la ficha (Variantes, Tamaños, Estados, Anatomía, Comportamiento, Uso, Accesibilidad y código, Nombre accesible, Teclado, Código…), también las partes de la anatomía y las tarjetas Haz y No hagas; solo se quedan en inglés los nombres que existen igual en Figma y en código (componentes, propiedades y sus valores, teclas). El resto del texto en español, con las reglas de [redaccion.md](../../figma-component/references/redaccion.md). Los textos salen de la ficha de Figma: no los reescribas si no hace falta.
- **Tipografía**: toda la página va en Roboto (la fija `--doc-font-family` en `.sbdocs-content`), también las etiquetas que pongas dentro de las stories de la documentación (`fontFamily: 'var(--doc-font-family)'`, nunca el token de Open Sans). Solo los componentes usan Open Sans, y el código, monoespaciada. Un texto suelto en la MDX sale en serifa: ponlo siempre dentro de un párrafo (`<p>{…}</p>`).
- **Aspecto fijo de la página** (ya lo da `src/components/docs/page.css`, que se carga en todas las páginas Docs desde `.storybook/preview.tsx`; no lo repitas en la MDX): el `h1` grande y el primer párrafo como entradilla; las líneas de texto, de 600 px como mucho; los `h2` sin línea divisoria y con 40 px de espacio por encima, siempre el mismo; los `h3` a 18 px (26 de interlineado); los recuadros de los `Canvas` con fondo blanco (sobre gris, los Disabled casi no se ven), borde de 1 px y sin sombra. El botón y la tabla de props van en una sola caja (`.cd-playground`, en `spec.css`). Si algo de esto no se ve así, el fallo está en esos ficheros, no en la página del componente.
- **El índice lateral «En esta página» sale solo** a partir de los `##` y `###`: no escribas uno a mano, y pon títulos cortos.
- **La página también tiene que ser accesible**: un solo `#`, niveles de título sin saltos, tablas con `caption` (los bloques ya lo llevan), enlaces que dicen adónde van.
- **Los tokens de la documentación son `--doc-*`, no los de Figma.** Están en `src/components/docs/doc-tokens.css` (espaciado, esquinas, bordes, colores, tipografía en Roboto) y no salen en Fundamentos ni en el panel «Tokens». Nada de `var(--space-…)` ni `var(--color-…)` en `spec.css`, `SpecBlocks` ni en las ilustraciones de las stories de Docs: eso es del sistema de diseño y solo lo usan los componentes. Si falta un valor, añádelo a `doc-tokens.css`. Los bloques compartidos están en `src/components/docs/SpecBlocks.tsx`, con sus estilos en `spec.css` y sus stories. Si hace falta un bloque nuevo, añádelo ahí con su story (`tags: ['!dev']`), no en la MDX de un componente.

## Bloques disponibles

| Bloque | Sección | Qué enseña |
|---|---|---|
| `DocLinks` | Cabecera | Los dos enlaces de la cabecera como botoncitos: «Ficha en Figma» (con el logotipo de Figma en sus colores) y «Patrón APG» (con el logotipo W3C, el 3 en azul). Se abren en una pestaña nueva y lo dicen para lectores de pantalla. |
| `Anatomy` | Anatomía | El componente en su estado más completo, con un marcador por parte (prop `markers`, como en el Lienzo de Figma) y la leyenda numerada. Marcadores: punto, palito y número (por defecto); `chip`, solo el número pegado a la parte; y `bracket`, un corchete a la derecha con el número y el nombre. Las partes pueden llevar `number` («1.1») y el bloque `stacked` pone la leyenda debajo. |
| `MotionExample` | Comportamiento | Esquema de una animación de entrada y salida: un viewport simulado (`width` y `height` reales) con la story dentro, que se puede probar, y las flechas Slide-in y Slide-out encima. Uno por breakpoint (desktop y mobile). |
| `DoDont` | Uso | La pareja de tarjetas Haz y No hagas, con el escenario real; el ejemplo va sobre blanco y el texto, sobre un fondo verde o rojo muy suave (`--doc-color-do-bg` y `--doc-color-dont-bg`). |
| `PatternNote` | Accesibilidad y código | El patrón APG con su enlace, el elemento HTML y los avisos de la APG. |
| `KeyboardTable` | Accesibilidad y código | Las teclas del contrato, con su acción y la story que las prueba. |
| `AriaTable` | Accesibilidad y código | Roles, estados y propiedades ARIA del contrato. |
| `ContrastTable` | Accesibilidad y código | Los contrastes de cada parte en cada estado, calculados con los tokens. |
| `WcagTable` | Accesibilidad y código | Los criterios WCAG y cómo se cumplen. |
| `ContractList` | Accesibilidad y código | Las listas del contrato: `focus`, `figmaDifferences` y `manualChecks` (estas, como casillas). |

De Storybook se usan `Meta`, `Canvas`, `Controls` y `Source` (`@storybook/addon-docs/blocks`). `StateMatrix` sigue en `SpecBlocks.tsx`, pero no se usa en la página de un componente: ni matriz ni `ArgTypes`.

## Orden de la página

1. Cabecera: título, descripción y `<DocLinks>` (botoncitos a Figma y a la APG).
2. **Botón de muestra y tabla de props en una sola caja** (`<div className="cd-playground">`): el `Canvas` de la primera variante con sus `Controls`. Es lo único de la página que cambia con los controles.
3. **Variantes**: una subsección `###` por variante, con su `Canvas`.
4. **Tamaños**: una sola fila con los tamaños uno al lado de otro, solo con la variante Primary (si el componente tiene `size`).
5. **Estados**: una subsección `###` por variante, con una fila de Enabled, Hover, Pressed, Focus y Disabled.
6. **Anatomía**, con `markers`.
7. **Uso**.
8. **Accesibilidad y código**.

Las secciones 3, 4 y 5 usan las stories ocultas «fijas» de [stories.md](stories.md#ilustraciones-fijas-para-la-documentación), no las de los controles.

## Plantilla

```mdx
import { Canvas, Controls, Meta, Source } from '@storybook/addon-docs/blocks'
import * as ButtonStories from './Button.stories'
import { contract } from './Button.a11y'
import {
  Anatomy, AriaTable, ContractList, ContrastTable, DocLinks, DoDont,
  KeyboardTable, PatternNote, WcagTable,
} from '../docs/SpecBlocks'
import { Button } from './Button'

<Meta of={ButtonStories} />

# Button

{/* Cabecera: la descripción de la ficha de Figma. */}
Lanza la acción principal de una vista: continuar, aplicar, ver disponibilidad.
Si lleva a otra página, usa un enlace.

<DocLinks
  figma="https://www.figma.com/design/iQsVtsnywiehO4ZO0g0xSk/?node-id=2081-39045"
  apg="https://www.w3.org/WAI/ARIA/apg/patterns/button/"
  pattern="Button"
/>

<div className="cd-playground">
  <Canvas of={ButtonStories.Primary} sourceState="none" />
  <Controls of={ButtonStories.Primary} />
</div>

## Variantes

Dos variantes: Primary y Secondary. Propiedades de Figma: Size, Variant, State y Label.
State no es una prop: los estados los da el navegador.

### Primary

<Canvas of={ButtonStories.VariantPrimary} />

### Secondary

<Canvas of={ButtonStories.VariantSecondary} />

## Tamaños

Tres tamaños, iguales en las dos variantes (aquí, Primary). Large, 48 px de alto (size/control/md)…

<Canvas of={ButtonStories.Sizes} />

## Estados

Enabled, Hover, Pressed, Focus y Disabled de cada variante.

### Primary

<Canvas of={ButtonStories.StatesPrimary} />

### Secondary

<Canvas of={ButtonStories.StatesSecondary} />

## Anatomía

{/* markers: un punto (x, y en % del componente), el lado hacia el que sale el palito y su largo, con tokens.
    Se copian del Lienzo de la ficha de Figma, en el mismo orden que las partes. */}
<Anatomy
  markers={[
    { x: '50%', y: '25%', side: 'top', length: 'var(--space-10)' },
    { x: '14%', y: '83%', side: 'bottom', length: 'calc(var(--space-9) + var(--space-2))' },
    { x: '95%', y: '106%', side: 'bottom', length: 'calc(var(--space-10) + var(--space-3))' },
  ]}
  parts={[
    { name: 'Label', description: 'Estilo body/md-strong. Dice la acción con un verbo.' },
    { name: 'Container', description: 'Alto mínimo según Size. Fondo bg/action.' },
    { name: 'Focus ring', description: '2 px de border/focus separados 2 px. Solo aparece con teclado.' },
  ]}
>
  <Button label="Continuar" className="pseudo-focus-visible" />
</Anatomy>

## Uso

<DoDont
  doExample={<Button label="Continuar" />}
  doText="Una sola acción principal por vista, con un verbo que diga lo que pasa al pulsar."
  dontExample={<Button label="CONTINUAR" />}
  dontText="No escribas el label en mayúsculas: se lee peor, sobre todo con dislexia o baja visión."
/>

## Accesibilidad y código

<PatternNote contract={contract} />

### Nombre accesible

<p>{contract.accessibleName}</p>

### Teclado

<KeyboardTable contract={contract} />

### Estados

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

### Código

<Source language="html" code={`<button type="button">Continuar</button>`} />

Usa el elemento `<button>` nativo: ya tiene el rol, el focus y Enter y Space. Con otro
elemento habría que programarlos a mano.

### Pruebas manuales

Lo que axe y los tests no comprueban, con lectores de pantalla reales, zoom y alto contraste. Repásalo
antes de dar el componente por bueno.

<ContractList contract={contract} list="manualChecks" />
```

- Si hay diferencias con Figma ya decididas, añade `### Decisiones` en Accesibilidad y código con `<ContractList contract={contract} list="figmaDifferences" />`.
- En un componente compuesto, añade entre Estados y Anatomía una subsección `###` por pieza, como en la ficha.
- Si el componente no tiene `size`, quita la sección Tamaños; si no tiene variantes, deja una sola subsección en Variantes.
- Los nombres de los tokens se escriben como en Figma, sin el prefijo `color/`: «bg/action».
