# APG y contrato de accesibilidad

La APG (WAI-ARIA Authoring Practices Guide, del W3C) dice, para cada tipo de widget, qué teclas tiene que atender, qué roles, estados y propiedades ARIA lleva y qué pasa con el focus. Es la especificación de comportamiento del componente: Figma dice cómo se ve y la APG cómo funciona.

## Cómo se lee

1. Abre `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/` con WebFetch (o con el agente `web-fetch`, pidiéndole lo que necesitas, no un resumen). **Nunca de memoria.** Si no se puede leer, para y avisa.
2. Lee estas secciones enteras:
   - **About This Pattern**: qué es el patrón y sus **avisos** (bloques «Warning» o «Note»). Por ejemplo, la página del Slider avisa de que algunos lectores de pantalla táctiles no pueden cambiar el valor. Cada aviso va a `apgWarnings` y a `manualChecks`.
   - **Keyboard Interaction**: cada tecla, con su acción. Algunas están marcadas como opcionales («Optional»).
   - **WAI-ARIA Roles, States, and Properties**: el rol, el nombre accesible y cada `aria-*`, con el elemento en el que va.
   - **Examples**: abre el ejemplo más parecido al componente. Ahí se ve el manejo del focus (a dónde va al abrir, al cerrar, al borrar) mejor que en el texto. Su sección **Assistive Technology Support**, si la tiene, dice qué lectores lo anuncian bien: se usa en el [plan de pruebas](lector-pantalla.md).
3. Si el componente usa una técnica de teclado o de nombres, lee también la práctica correspondiente:
   - roving tabindex o `aria-activedescendant`: `https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/`;
   - nombre y descripción accesibles: `https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/`.
4. Los ejemplos de la APG enseñan el patrón: no son código para copiar ni están probados en todas las combinaciones de navegador y lector de pantalla. Úsalos para entender el comportamiento y escríbelo con las reglas del proyecto.

## Patrones

Los 30 patrones de la APG, con su slug (ojo: cuatro no coinciden con el nombre) y el elemento nativo que conviene usar cuando existe.

| Patrón | Slug | Elemento nativo |
|---|---|---|
| Accordion | `accordion` | `<button aria-expanded>` en un heading; `<details>` solo si no hace falta el teclado entre cabeceras |
| Alert | `alert` | — (`role="alert"`) |
| Alert and Message Dialogs | `alertdialog` | `<dialog>` con `role="alertdialog"` |
| Breadcrumb | `breadcrumb` | `<nav>` + `<ol>` |
| Button | `button` | `<button>` |
| Carousel | `carousel` | — |
| Checkbox | `checkbox` | `<input type="checkbox">` |
| Combobox | `combobox` | — (`<select>` si basta una lista sin filtro) |
| Dialog (Modal) | `dialog-modal` | `<dialog>` con `showModal()` |
| Disclosure (Show/Hide) | `disclosure` | `<button aria-expanded aria-controls>` |
| Feed | `feed` | — |
| Grid | `grid` | — |
| Landmarks | `landmarks` | `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, `<section aria-labelledby>` |
| Link | `link` | `<a href>` |
| Listbox | `listbox` | — (`<select>` si basta) |
| Menu and Menubar | `menubar` | — |
| Menu Button | `menu-button` | `<button aria-haspopup aria-expanded>` |
| Meter | `meter` | `<meter>` |
| Radio Group | `radio` | `<fieldset>` + `<input type="radio">` |
| Slider | `slider` | `<input type="range">` |
| Slider (Multi-Thumb) | `slider-multithumb` | — (dos `<input type="range">` si se puede) |
| Spinbutton | `spinbutton` | `<input type="number">` solo si su aspecto encaja |
| Switch | `switch` | `<button role="switch" aria-checked>` o `<input type="checkbox" role="switch">` |
| Table | `table` | `<table>` |
| Tabs | `tabs` | — |
| Toolbar | `toolbar` | — |
| Tooltip | `tooltip` | — |
| Tree View | `treeview` | — |
| Treegrid | `treegrid` | — |
| Window Splitter | `windowsplitter` | — |

Si la lista de la página de patrones (`https://www.w3.org/WAI/ARIA/apg/patterns/`) ya no coincide con esta tabla, manda la página: actualiza la tabla en la misma PR.

### Cómo elegir

- Decide por **lo que hace** el componente, no por cómo se llama en Figma. Un «selector» que abre un panel con controles es un **Disclosure**; si abre una lista de opciones para elegir una, es un **Listbox** o un **Combobox**; si bloquea el resto de la página, es un **Dialog (Modal)**.
- Un panel que se superpone y atrapa el focus (un drawer o una hoja inferior) es un **Dialog (Modal)**, aunque salga por un lado.
- Un compuesto aplica un patrón por pieza: el Drawer es un Dialog (Modal) y su botón de cerrar es un Button.
- **Si dos patrones encajan, o ninguno, para y pregunta**, con las opciones y lo que cambia para la persona usuaria en cada una (qué teclas, qué anuncia el lector de pantalla).

### Componentes sin patrón

Los componentes que no son widgets interactivos (Badge, Card, Avatar…) no tienen patrón en la APG. Igualmente llevan contrato:

- `pattern: null` y `noPatternReason`, con el motivo: «No es interactivo: es texto con estilo».
- La semántica HTML que le toca (`<span>`, `<article>`, un heading…), el nombre accesible si lo necesita y cómo se anuncia.
- `keyboard: []` si no recibe el focus. Si algo dentro lo recibe (un enlace en una Card), sigue el patrón de esa pieza.
- Los criterios WCAG que apliquen, sobre todo 1.3.1 y 1.4.1 (que el color no sea lo único que da la información).

## El contrato

Cada componente tiene un fichero `src/components/<Nombre>/<Nombre>.a11y.ts` que exporta su contrato con el tipo `A11yContract` de `src/components/docs/contract.ts`. Ese fichero:

- se escribe **antes** que el componente;
- lo leen las stories (los tests de teclado) y la documentación (las tablas de teclado y de ARIA), así las tres cosas dicen lo mismo;
- lo comprueba `npm run lint`: si falta, si el patrón no apunta a la APG o si una tecla no tiene su story, el lint falla.

```ts
import type { A11yContract } from '../docs/contract'

export const contract: A11yContract = {
  component: 'Button',
  pattern: { name: 'Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  element: '<button type="button">',
  accessibleName: 'El texto visible del label: «Continuar». Si la acción necesita más contexto, se amplía con texto oculto, no con aria-label.',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al button.', story: 'Teclado' },
    { keys: 'Enter', action: 'Lo activa.', story: 'Teclado' },
    { keys: 'Space', action: 'Lo activa.', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'role', element: 'button', value: 'button (implícito en <button>)' },
    { attribute: 'disabled', element: 'button', value: 'en el estado Disabled; deja de recibir el focus' },
  ],
  focus: ['Focus visible con el anillo estándar (2 px de border/focus separado 2 px) solo con :focus-visible.'],
  wcag: [
    { criterion: '2.1.1 Keyboard (A)', how: 'Funciona con Enter y Space.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo border/focus de 2 px.' },
    { criterion: '2.5.8 Target Size (AA)', how: 'Alto de 48 px: supera los 44 × 44 px del proyecto.' },
  ],
  apgWarnings: [],
  figmaDifferences: [],
  manualChecks: ['Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Tab hasta el button: se anuncia «Continuar», botón.', 'Con zoom al 200 % el label no se corta.'],
}
```

Reglas del formato (el lint las lee como texto, así que no las cambies):

- `pattern` es `{ name, url }` con la URL de la página del patrón, o `null` con `noPatternReason`.
- Cada fila de `keyboard` lleva `story`: el nombre exportado (`export const …`) de la story que prueba esa tecla en `<Nombre>.stories.tsx`. Todas las filas apuntan a la misma story, `Teclado`, que las prueba todas en un solo `play`.
- Las teclas se escriben como en la ficha: Tab, Shift + Tab, Enter, Space, Esc, Arrow Up / Arrow Down, Home, End, Page Up / Page Down.
- `optional: true` en las teclas que la APG marca como opcionales.
- Los textos van en español, con las reglas de [redaccion.md](../../figma-component/references/redaccion.md).

### Qué tiene que tener el contrato

- **Elemento o rol**, y por qué ese.
- **Nombre accesible**: de dónde sale y qué hacer si falta contexto. Si hay texto visible, el nombre accesible lo contiene (WCAG 2.5.3).
- **Teclado**: todas las teclas obligatorias de la APG, más las opcionales que tenga la ficha de Figma. Si el componente recibe el focus, también Tab (y Shift + Tab si el orden importa).
- **ARIA**: cada rol, estado y propiedad, en qué elemento y con qué valores. Si un atributo es implícito por el elemento nativo, dilo en `value` y no lo pongas en el código.
- **Focus**: dónde está al empezar, a dónde va al abrir, al cerrar, al borrar o al deshabilitar, y si queda atrapado (solo en los modales).
- **WCAG**: los criterios que aplican y cómo se cumplen. Revisa siempre:
  - 1.3.1 Info and Relationships · 1.4.1 Use of Color · 1.4.3 Contrast (Minimum) · 1.4.11 Non-text Contrast · 1.4.4 Resize Text · 1.4.10 Reflow · 1.4.12 Text Spacing;
  - 2.1.1 Keyboard · 2.1.2 No Keyboard Trap · 2.4.3 Focus Order · 2.4.7 Focus Visible · 2.4.11 Focus Not Obscured (Minimum) · 2.5.3 Label in Name · 2.5.8 Target Size (Minimum), con 44 × 44 px como mínimo del proyecto;
  - 4.1.2 Name, Role, Value · 4.1.3 Status Messages, si el componente anuncia cambios;
  - 2.3.3 Animation from Interactions, si hay animaciones: respeta `prefers-reduced-motion`.
- **Avisos de la APG** (`apgWarnings`).
- **Pruebas manuales** (`manualChecks`): lo que axe y los tests no comprueban. Como mínimo, el plan de pruebas con lectores reales (combinación, orden y qué se anuncia en cada estado, con el formato de [lector-pantalla.md](lector-pantalla.md#cómo-se-escribe-cada-prueba)), zoom al 200 % y al 400 % (reflow), Windows en alto contraste (`forced-colors`) y, si hay arrastre o gestos, el móvil táctil.

## Figma y la APG

Compara el contrato con la ficha de Figma (Accesibilidad y código y Anatomía) **antes** de escribir código. Son diferencias:

- La APG pide una tecla obligatoria que la ficha no tiene, o la ficha tiene una tecla con otra acción.
- El rol o el elemento no coinciden (la ficha dice `<div>` clicable y la APG pide `<button>`).
- El focus va a otro sitio (al abrir, la ficha lo deja en el trigger y la APG lo lleva al panel).
- Falta un estado que la APG necesita ver (un Focus, un Open, un Checked que se distinga sin color).
- El nombre accesible de la ficha no contiene el texto visible.

Cuando hay una diferencia:

1. **Para y pregunta** antes de escribir código, con una tabla: qué dice Figma, qué dice la APG (con el enlace a la sección) y qué propones.
2. Con la respuesta, apunta la decisión en `figmaDifferences` y, si Figma tiene que cambiar, avisa en el resumen final para que se corrija la ficha (con `/figma-component`).

No son diferencias, y no hace falta parar:

- Una tecla **opcional** de la APG que la ficha no tiene: no se pone, y se dice en el resumen.
- La ficha da más detalle que la APG (un texto de ejemplo, un contraste medido).
