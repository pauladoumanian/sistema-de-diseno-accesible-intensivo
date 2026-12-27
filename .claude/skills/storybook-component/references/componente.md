# El componente en código

## Dónde va

```
src/components/
├── docs/                    ← bloques compartidos de la documentación y tipo del contrato
└── Button/
    ├── Button.a11y.ts       ← contrato de accesibilidad (se escribe primero)
    ├── Button.tsx           ← el componente
    ├── Button.css           ← sus estilos, solo con tokens
    ├── Button.stories.tsx   ← stories y tests
    ├── Button.mdx           ← documentación
    └── index.ts             ← export { Button } y sus tipos
```

- La carpeta y los ficheros llevan el nombre de Figma en PascalCase: `Button`, `IconButton`, `OccupancySelector`.
- Storybook los muestra como «Componentes/<Nombre>» (`titlePrefix` en `.storybook/main.ts`). No pongas `title` a mano.
- En un compuesto, cada pieza con estados propios tiene su carpeta (`OccupancyTrigger`, `OccupancyPanel`…) y el compuesto las importa. Las piezas sin estados pueden ser partes internas del compuesto.
- `npm run lint` comprueba que cada carpeta (salvo `docs`) tiene los cinco ficheros con su nombre: `.a11y.ts`, `.tsx`, `.stories.tsx`, `.mdx` e `index.ts`.

## Props

Cada propiedad de Figma pasa a código en camelCase. Los estados de interacción no son props.

| Propiedad en Figma | En código | Por qué |
|---|---|---|
| Texto: `Label`, `Title`, `Value`, `Step title` | `label`, `title`, `value`, `stepTitle` | El mismo nombre, en camelCase. |
| Booleana: `Show close`, `Show label` | `showClose`, `showLabel` | El mismo nombre, en camelCase. |
| Instance swap: `Content` | `children` | En React, el contenido de un hueco va en `children`. Si hay más de un hueco, el nombre de Figma en camelCase. |
| Variante visual `Variant` | `variant` | El mismo nombre, en minúscula. Si un maestro antiguo la llama `Type`, pide que en Figma se renombre a `Variant`: `type` es un atributo de `<button>`. |
| `State = Hover / Pressed / Focus` | ninguna | Los da el navegador: `:hover`, `:active`, `:focus-visible`. Se ven en Storybook con el addon pseudo-states. |
| `State = Disabled` | `disabled` | El atributo nativo. |
| `State = Open / Closed` (compuesto) | `open`, `defaultOpen`, `onOpenChange` | Estado de la interfaz que se puede controlar desde fuera o dejar que lo lleve el componente. |
| `Limit = None / Min / Max` | ninguna | Se calcula con `value`, `min` y `max`. |
| Otra variante (`Range`, `Back`…) | `range`, `back`… | El mismo nombre, en camelCase. Los valores en minúscula: `'primary'`, o `true`/`false` si son `True`/`False`. |

- Si un nombre de Figma choca con un atributo HTML o con una prop de React (`type`, `name`, `value` con otro sentido, `key`, `ref`), no lo inventes: propón el nombre y que se renombre en Figma, y pregunta.
- Los valores de una variante son un tipo unión con los valores de Figma en minúscula: `variant?: 'primary'`.
- Los callbacks se llaman `on<Acción>`: `onClick`, `onOpenChange`, `onValueChange`.
- Cada prop lleva un comentario JSDoc en español: sale en la tabla de props de la documentación.

## Cómo se escribe

```tsx
import type { ComponentPropsWithRef } from 'react'
import './Button.css'

export type ButtonProps = ComponentPropsWithRef<'button'> & {
  /** Variante de Figma (`Variant`). */
  variant?: 'primary'
  /** Texto del button (`Label` en Figma). Di la acción con un verbo: «Continuar». */
  label: string
}

/** Lanza la acción principal de una vista. Si lleva a otra página, usa un enlace. */
export const Button = ({ variant = 'primary', label, type = 'button', className, ...props }: ButtonProps) => (
  <button
    type={type}
    className={['btn', `btn--${variant}`, className].filter(Boolean).join(' ')}
    {...props}
  >
    {label}
  </button>
)
```

- Componentes de función con exportación con nombre. React 19: `ref` llega como una prop más, sin `forwardRef`.
- Extiende las props del elemento nativo (`ComponentPropsWithRef<'button'>`) y pásale el resto (`...props`), así funcionan `aria-*`, `id` o `onClick` sin hacer nada.
- `<button>` siempre con `type` (por defecto `"button"`).
- **Solo el ARIA del contrato**, y nada que ya dé el elemento nativo (`role="button"` en un `<button>` sobra).
- Los ids que relacionan elementos (`aria-controls`, `aria-labelledby`) salen de `useId()`.
- El manejo del focus del contrato (llevarlo al panel, devolverlo al trigger al cerrar) va en el componente, no en quien lo usa.
- Los iconos decorativos llevan `aria-hidden="true"`. Un control que solo tiene icono necesita nombre accesible (`aria-label` o texto oculto) y es obligatorio en sus props.
- Los mensajes que cambian sin que la persona mueva el focus (un contador, un error) se anuncian como dice el contrato (`aria-live`, `role="status"`).

## CSS

- Un fichero `<Nombre>.css` importado por el componente. **Las clases son las de la tarjeta Code de la ficha de Figma** (Button: `btn`, `btn--primary`, `btn--secondary`). Las que no estén ahí siguen el mismo patrón BEM: `btn__icon`. Si la ficha no tiene clases, usa el nombre del componente en kebab-case (`occupancy-trigger`) y dilo en el resumen.
- **Solo tokens** (`var(--color-…)`, `var(--space-…)`, `var(--radius-…)`, `var(--border-width-…)`, `var(--typography-…)`). Lo comprueban el hook al editar y `npm run lint`. Si no hay token para algo, **para y pregunta**: no escribas el valor.
  - Alturas y touch target: `var(--size-control-md)` (48), `var(--size-control-lg)` (56) y `var(--size-target-min)` (44), de la colección «Tamaños» de Figma. Siempre como mínimo (`min-block-size`, `min-inline-size`), nunca como `height` fijo, y con un padding que quepa dentro: así el control crece si el texto lo necesita. Si el maestro tiene un alto sin variable, pregunta.
  - Radios y bordes: `var(--radius-*)` y `var(--border-width-*)`, los de la colección «Radios y bordes» de Figma. Pills y círculos, `var(--radius-full)`. Si el maestro tiene un radio sin enlazar a una variable, usa el token del mismo valor y avísalo; si no hay ninguno, pregunta.
- Tipografía: las cinco variables del estilo de texto de Figma, siempre juntas (ver Fundamentos/Tipografía · Semánticos).
- Estados con pseudoclases, en este orden: `:hover`, `:active` (Pressed), `:focus-visible`, `:disabled` (o `[aria-disabled='true']` si el contrato lo pide).
- Focus: el anillo estándar de Fundamentos/Color · Accesibilidad, con `outline`, que sigue viéndose en `forced-colors`. Nada de `outline: none` sin otro indicador.

  ```css
  .btn:focus-visible {
    outline: var(--border-width-2) solid var(--color-border-focus);
    outline-offset: var(--border-width-2);
  }
  ```

- No fijes altos en contenedores de texto (WCAG 1.4.12): usa `min-block-size` y padding.
- Propiedades lógicas (`padding-inline`, `margin-block`) en lugar de `left`/`right`.
- Si hay transiciones o animaciones, desactívalas con `@media (prefers-reduced-motion: reduce)`.
- Si el estado se ve solo con fondos o sombras, añade un borde o un `outline` en `@media (forced-colors: active)`, que los quita.
- El texto en mayúsculas se escribe así en el contenido, nunca con `text-transform` (y la ficha suele prohibirlo).
