# Stories y tests

Las reglas generales de este Storybook salen de `npx storybook skills write-stories` (CSF Factories, `preview.meta`, `canvas` sin `within()`, sin `title`…) y mandan sobre los ejemplos de aquí. Este fichero añade lo que pide el sistema de diseño.

## Qué stories hay que escribir

**Pocas stories visibles.** La barra lateral enseña, por componente: una story por cada valor de `Variant` (`Primary`, `Secondary`… y más adelante `Link`) y nada más. El teclado y el lector de pantalla se ven en sus pestañas. No hagas una story por estado ni por tamaño (`PrimaryHover`, `SecondaryDisabled`, `PrimaryMedium`…): se ven con los controles y en la documentación.

| Story | Visible | Para qué | Cómo |
|---|---|---|---|
| Una por valor de `Variant` (`Primary`, `Secondary`…) | Sí | Jugar con las props de esa variante | `args: { variant }` y los controles del `meta` (ver abajo). El nombre exportado es el valor de Figma. |
| `Teclado` | No (`tags: ['!dev']`) | Probar todas las filas de `keyboard` del contrato | Un solo `play` con solo teclado (ver «Tests de teclado»). |
| `ScreenReader` | No (`tags: ['!dev']`) | Comprobar lo que anuncia el lector virtual: la parte automática del plan | `play` con `virtual`; ver [lector-pantalla.md](lector-pantalla.md#2-parte-automática-la-story-screenreader). |
| `Disabled`, `AccessibleName` | No (`tags: ['!dev']`) | Probar el estado desactivado y el nombre accesible | `play` que busca el elemento por rol y nombre. |
| Casos de contenido (`LongLabel`, `HiddenText`…) | No | Texto largo, sin texto opcional, valores en el límite | `args`. Solo los que tengan sentido para el componente. |
| Medidas y área táctil (`SizeHeights`, `TargetSize…`) | No | Comprobar que cada tamaño mide lo que dice Figma | `play` con `getBoundingClientRect()` y `getComputedStyle(…, '::before')`. |
| Ilustraciones de la documentación (`VariantPrimary`, `Sizes`, `StatesPrimary`…) | No | Lo que enseñan las secciones Variantes, Tamaños y Estados | `render` con valores **fijos** (ver «Ilustraciones fijas»). |
| Ejemplos de Uso (`UsageDo…`, `UsageDont…`) | No | Los escenarios Haz y No hagas de la documentación | `render` con el escenario. |

Con `tags: ['!dev']` la story sale de la barra lateral pero el CI sigue ejecutándola y la documentación puede mostrarla con `<Canvas of={...} />`.

`npm run lint` comprueba que existe un `export const` para cada `story` del contrato.

Los nombres exportados van en inglés y en PascalCase. Excepción: `Teclado`, que lleva el nombre de la sección de la ficha.

## Controles: jugar con las propiedades de Figma

El `meta` define los controles una vez y todas las stories visibles los comparten. Salen en el panel de abajo, en una sola lista y sin apartados, con los nombres de las propiedades de Figma:

```tsx
// State no es una prop (los estados los da el navegador): el control añade la clase que
// el addon pseudo-states usa para forzar Hover, Pressed y Focus.
const stateClass = { hover: 'pseudo-hover', pressed: 'pseudo-active', focus: 'pseudo-focus-visible' } as const

const meta = preview.meta({
  component: Button,
  args: { label: 'Continuar', onClick: fn() },
  argTypes: {
    variant: { control: 'radio', options: ['primary', 'secondary'] },
    size: { control: 'radio', options: ['large', 'medium', 'small'] },
    // Desactivado no recibe el focus ni responde al ratón: con disabled, state no sale ni se aplica.
    state: { control: 'radio', options: ['enabled', 'hover', 'pressed', 'focus'], if: { arg: 'disabled', truthy: false } },
    disabled: { control: 'boolean' },
  } as object,
  parameters: {
    layout: 'centered', // el componente, centrado en el espacio blanco de su página
    // Pestaña «Teclado»: las teclas del contrato (import { contract } from './Button.a11y').
    keyboard: contract.keyboard,
    // Pestaña «Lector de pantalla»: pasos que se ejecutan con «Ejecutar la prueba».
    screenReader: {
      steps: [
        { label: 'Inicio', command: 'start' },
        { label: 'Activar', command: 'act' },
      ],
    },
    controls: { include: ['variant', 'size', 'state', 'label', 'hiddenText', 'disabled'] },
  },
  render: (args) => {
    const { state, className, ...props } = args as ButtonProps & { state?: keyof typeof stateClass | 'enabled' }
    const forced = state && state !== 'enabled' ? stateClass[state] : undefined
    return <Button {...props} className={[className, forced].filter(Boolean).join(' ')} />
  },
})

export const Primary = meta.story({ args: { variant: 'primary' } })
export const Secondary = meta.story({ args: { variant: 'secondary' } })
```

- Un control por cada propiedad de Figma que sea una prop, más `state` si el componente tiene estados de interacción. No pongas controles de props que no están en Figma (`onClick`, `type`…): `controls.include` los deja fuera.
- Los controles no dejan combinar estados que no existen: `state` lleva `if: { arg: 'disabled', truthy: false }`, así no se puede ver un Disabled con Focus, Hover o Pressed.
- Cada story visible fija solo `variant`; el resto lo cambia quien juega.

## Ilustraciones fijas para la documentación

La página de Docs tiene arriba un botón con la tabla de props (los controles), y debajo secciones que ilustran. Esas secciones **no deben cambiar** cuando alguien toca un control. Por eso:

- No reutilices `Primary` ni `Secondary` en ellas: comparten `args` con la tabla. Escribe stories propias (`VariantPrimary`, `VariantSecondary`), ocultas.
- Los valores van fijos en el `render`: el label no sale de `args` (`label="Continuar"`, o el nombre del tamaño en la sección Tamaños).
- **Variantes**: una story por variante. **Tamaños**: una sola fila con la variante Primary y los tres tamaños uno al lado de otro, cada botón con su nombre (`Large`, `Medium`, `Small`). **Estados**: una fila por variante con Enabled, Hover, Pressed, Focus y Disabled, forzados con las clases de `stateClass`. No hay matriz variantes × estados.
- El espaciado y la tipografía de estas ilustraciones (huecos entre botones, etiquetas de estado) usan los tokens de la documentación `--doc-*` (por ejemplo `var(--doc-space-6)` y `fontFamily: 'var(--doc-font-family)'`), no los de Figma ni la serifa por defecto del navegador. El botón en sí, con los tokens del sistema.

## Estados visuales con pseudo-states

El addon `storybook-addon-pseudo-states` fuerza las pseudoclases del CSS, así una story enseña el Hover sin pasar el ratón y axe revisa el contraste de ese estado.

En el control `state` y en las filas de Estados de la documentación se fuerzan añadiendo la clase del addon (`pseudo-hover`, `pseudo-active`, `pseudo-focus-visible`), como en el `meta` de arriba. Si un componente tiene un solo estado que necesita su propia story (un `Open` con `play`, por ejemplo), se fuerza con `globals`:

```tsx
export const Hover = meta.story({ globals: { pseudo: { hover: true } } })
```

**Siempre en `globals`, nunca en `parameters`.** Con `parameters.pseudo` el addon copia el estado a los globals compartidos y se queda pegado al cambiar de story (el anillo de Focus aparecía en todas, también en Disabled). Los `globals` de una story solo valen para ella.

Si el componente se pinta fuera de `#storybook-root` (un `<dialog>` o un portal), añade `rootSelector: 'body'` dentro de `pseudo`.

Forzar Focus solo enseña el anillo: que el focus llega de verdad con el teclado lo prueba `Teclado`.

## Tests de teclado: una sola story, `Teclado`

Todas las filas de `keyboard` del contrato apuntan a `story: 'Teclado'`. Su `play`:

1. llega al componente con `userEvent.tab()`, nunca con un clic (si la tecla es Tab, ese es el test);
2. pulsa cada tecla con `userEvent.keyboard(...)`: `'{Enter}'`, `'[Space]'`, `'{Escape}'`, `'{ArrowDown}'`, `'{Home}'`, `userEvent.tab({ shift: true })`;
3. comprueba, fila por fila, el resultado que dice el contrato: que se llamó al callback (`fn()`), que cambió un `aria-*`, a dónde fue el focus (`toHaveFocus()`), el valor nuevo…

Si hace falta otro elemento para probar una tecla (un botón anterior para Shift + Tab), el `render` de la story lo añade.

```tsx
export const Teclado = meta.story({
  name: 'Teclado',
  tags: ['!dev'],
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--doc-space-4)' }}>
      <Button variant="secondary" label="Volver" />
      <Button {...args} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const back = canvas.getByRole('button', { name: 'Volver' })
    const next = canvas.getByRole('button', { name: 'Continuar' })
    await userEvent.tab() // Tab
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await expect(next).toHaveFocus()
    await userEvent.tab({ shift: true }) // Shift + Tab
    await expect(back).toHaveFocus()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}') // Enter y Space
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('[Space]')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
})
```

- En componentes con estado (Open, un valor), prueba también la vuelta: Esc cierra **y** el focus vuelve al trigger.
- En los modales, prueba que Tab y Shift + Tab no salen del diálogo.
- En Disabled, comprueba `toBeDisabled()` y que Tab se lo salta; no hagas clic.

## Paneles de abajo: Tokens, Teclado y Lector de pantalla

Los tres están en `.storybook/ds-panels/`. El `meta` les da los nombres de Figma (`parameters.tokens`), las teclas (`parameters.keyboard`) y los pasos del lector (`parameters.screenReader`), así salen en todas las stories del componente:

- **Tokens**: una tabla con los tokens de la variante que se está viendo (cambia con los controles) y dónde sale cada uno (parte, variante, estado y para qué se usa). Lo lee del CSS; la story solo aporta los nombres de Figma en `parameters.tokens` del `meta`: `scope` (la clase raíz), `parts` (partes de la anatomía y su selector; la raíz, la última), `variants` (propiedades con sus valores; el valor por defecto sin clase lleva `''`), y si hace falta `textPart`, `states`, `always` e `ignore`. Mira `Button.stories.tsx`. No cuenta los bloques `@media` que no están activos (`forced-colors`…).
- **Teclado**: la tabla de teclas del contrato (`keyboard: contract.keyboard`). Las teclas las prueba la story oculta `Teclado`.
- **Lector de pantalla**: usa el lector virtual de Guidepup. «Recorrido completo» lista lo que anuncia de principio a fin; «Ejecutar la prueba» ejecuta los `parameters.screenReader.steps` de la story (`start`, `next`, `act`) y enseña lo que anuncia en cada paso. `start` ya se coloca en el primer elemento de la story: no hace falta un `next` para llegar a él. No comprueba nada: eso lo hace la story `ScreenReader`. Ninguna de las dos sustituye a probar con un lector real.
- Son parte del manager de Storybook: tras tocar `.storybook/ds-panels/` hay que reiniciar Storybook.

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
- **Nunca** desactives axe en todo el componente. Si una story tiene que fallar a propósito (un No hagas que enseña el error de accesibilidad), desactiva **esa regla** en **esa story**, con un comentario que diga por qué, y dilo en la PR:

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
