# Stories y tests

Las reglas generales de este Storybook salen de `npx storybook skills write-stories` (CSF Factories, `preview.meta`, `canvas` sin `within()`, sin `title`…) y mandan sobre los ejemplos de aquí. Este fichero añade lo que pide el sistema de diseño.

## Qué stories hay que escribir

**Pocas stories visibles.** La barra lateral enseña solo `Playground`, `Variants` y las stories de teclado. No hagas una story por variante, por estado ni por tamaño (`PrimaryHover`, `SecondaryDisabled`…): para eso está `Variants`, y axe revisa todas sus celdas de una vez.

| Story | Visible | Para qué | Cómo |
|---|---|---|---|
| `Playground` | Sí | Una instancia con los controles de las props | `args` con la variante por defecto. La documentación la usa en `Canvas` y `Controls`. |
| `Variants` | Sí | La matriz completa de Figma (sección Variants) | `render` con `StateMatrix`: variantes × estados, y un bloque por tamaño si el componente tiene `size`. Los estados con `globals.pseudo` apuntando a `data-cell`; Disabled y el resto con `args`. |
| Una por fila de `keyboard` del contrato | Sí | Probar cada tecla (se ve en el panel Interactions) | `play` que usa solo el teclado. El nombre exportado es el de `story` en el contrato. |
| `Disabled`, `AccessibleName` | No (`tags: ['!dev']`) | Probar el estado desactivado y el nombre accesible | `play` que busca el elemento por rol y nombre. |
| Casos de contenido (`LongLabel`…) | No | Texto largo, sin texto opcional, valores en el límite | `args`. Solo los que tengan sentido para el componente. |
| Ejemplos de Usage (`UsageDo…`, `UsageDont…`) | No | Los escenarios Do y Don't de la documentación | `render` con el escenario. |

Con `tags: ['!dev']` la story sale de la barra lateral pero el CI sigue ejecutándola y la documentación puede mostrarla con `<Canvas of={...} />`.

`npm run lint` comprueba que existe un `export const` para cada `story` del contrato.

Los nombres exportados van en inglés y en PascalCase (`KeyboardEnter`). Pon `name` en español solo si el nombre no se entiende: `name: 'Teclado: Enter'`.

## Estados visuales con pseudo-states

El addon `storybook-addon-pseudo-states` fuerza las pseudoclases del CSS, así una story enseña el Hover sin pasar el ratón y axe revisa el contraste de ese estado.

Si un componente tiene un solo estado que necesita su propia story (un `Open` con `play`, por ejemplo), se fuerza igual:

```tsx
export const Hover = meta.story({ globals: { pseudo: { hover: true } } })
```

**Siempre en `globals`, nunca en `parameters`.** Con `parameters.pseudo` el addon copia el estado a los globals compartidos y se queda pegado al cambiar de story (el anillo de Focus aparecía en todas, también en Disabled). Los `globals` de una story solo valen para ella.

En `Variants`, cada celda lleva un atributo y el global apunta a él: `globals: { pseudo: { hover: '[data-cell="hover"]', active: '[data-cell="pressed"]', focusVisible: '[data-cell="focus"]' } }`.

Si el componente se pinta fuera de `#storybook-root` (un `<dialog>` o un portal), añade `rootSelector: 'body'` dentro de `pseudo`.

La celda Focus de `Variants` solo enseña el anillo: que el focus llega de verdad con el teclado lo prueba la story de Tab.

## Tests de teclado

Cada fila de `keyboard` del contrato es una story con `play` que:

1. llega al componente con `userEvent.tab()`, nunca con un clic (si la tecla es Tab, ese es el test);
2. pulsa la tecla con `userEvent.keyboard(...)`: `'{Enter}'`, `'[Space]'`, `'{Escape}'`, `'{ArrowDown}'`, `'{Home}'`, `'{Shift>}{Tab}{/Shift}'`;
3. comprueba el resultado que dice el contrato: que se llamó al callback (`fn()`), que cambió un `aria-*`, a dónde fue el focus (`toHaveFocus()`), el valor nuevo…

```tsx
import preview from '../../../.storybook/preview'
import { expect, fn } from 'storybook/test'
import { Button } from './Button'

const meta = preview.meta({
  component: Button,
  args: { label: 'Continuar', onClick: fn() },
})

export const KeyboardEnter = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
})
```

- En componentes con estado (Open, un valor), prueba también la vuelta: Esc cierra **y** el focus vuelve al trigger.
- En los modales, prueba que Tab y Shift + Tab no salen del diálogo.
- En Disabled, comprueba `toBeDisabled()` y que Tab se lo salta; no hagas clic.

## Nombre accesible

```tsx
export const AccessibleName = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Continuar' })).toBeVisible()
  },
})
```

Busca siempre por rol y nombre (`getByRole`), nunca por clase ni por `data-testid`: así el test falla si el rol o el nombre cambian.

## Accesibilidad (axe)

- `.storybook/preview.tsx` tiene `a11y.test: 'error'`: un fallo de axe hace fallar el test.
- **Nunca** desactives axe en todo el componente. Si una story tiene que fallar a propósito (un Don't que enseña el error de accesibilidad), desactiva **esa regla** en **esa story**, con un comentario que diga por qué, y dilo en la PR:

  ```tsx
  export const UsageDontNoName = meta.story({
    tags: ['!dev'],
    // Ejemplo de lo que no se hace: un icon button sin nombre accesible.
    parameters: { a11y: { config: { rules: [{ id: 'button-name', enabled: false }] } } },
  })
  ```

- axe encuentra solo una parte de los problemas: lo que no ve va a `manualChecks` del contrato.

## Cómo se ejecutan

```sh
npx storybook tools test run src/components/<Nombre>/<Nombre>.stories.tsx
npx storybook tools test run --changed
```

El CI (`.github/workflows/stories.yml`) ejecuta todas en cada PR.
