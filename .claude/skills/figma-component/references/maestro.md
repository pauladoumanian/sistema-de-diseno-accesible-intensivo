# Componente maestro

Reglas sacadas de los maestros que ya existen en la página Componentes: Button, Icon button, Spin button/button, Spin button/value, Spin button, Select, Occupancy selector/message, Occupancy selector/trigger, Occupancy selector/panel, Occupancy selector, Drawer/slot, Drawer content, Drawer, Slider thumb y Slider.

## Dónde va

- A la derecha de su ficha, en `x = ficha.x + 1700`, empezando en `y ≈ 0`.
- Si hay varias piezas, cada set va debajo del anterior (o al lado, si son estrechos), con 48 px o más de separación. De arriba abajo: de la pieza más pequeña a la más grande.
- Cada `COMPONENT_SET` lleva el marco estándar de Figma: padding 32, gap 24, radio 5 y borde punteado de 1 px. Las variantes se colocan en cuadrícula. **Ese marco no se enlaza a variables**: no forma parte del componente.

## Nombres

| Qué | Regla | Ejemplos reales |
|---|---|---|
| Componente / set | Inglés, Sentence case | `Button`, `Spin button`, `Select`; las piezas de un compuesto, con barra y en minúscula: `Spin button/button`, `Occupancy selector/trigger`, `Drawer/slot` |
| Propiedad de variante | Inglés, Title case, una palabra si se puede | `Variant`, `State`, `Limit`, `Icon`, `Back` |
| Valores de variante | Inglés, Title case | `Primary`; `Enabled`, `Hover`, `Pressed`, `Focus`, `Disabled`; `Open`, `Closed`; `Subtract`, `Add`; `None`, `Min`, `Max`; `True`, `False` |
| Propiedad de texto | Lo que contiene | `Label`, `Value`, `Title`, `Step title`, `Description` |
| Propiedad booleana | `Show …` | `Show label`, `Show close` |
| Instance swap | Lo que se cambia | `Content` |
| Capas internas | Inglés, nombre de la parte | `Label`, `Value`, `Circle`, `State layer`, `Field box` |

Nunca dejes `Property 1` ni nombres por defecto (`Frame 12`, `Rectangle`). Cada parte de la anatomía corresponde a una capa, pero en la ficha va en castellano: la capa `Close button` es «Botón de cerrar».

## Estados

- **Interactivo y simple** (como un button): `State = Enabled | Hover | Pressed | Focus | Disabled`. Quita `Pressed` si no cambia nada respecto a Hover (Icon button y Spin button/button no lo tienen).
- **Disclosure / desplegable**: el focus y el estado abierto son independientes, como en código (`:focus-visible` y `aria-expanded`). En el trigger, dos propiedades: `State = Enabled | Focus | Disabled` y `Panel = Closed | Open` (Disabled solo con Closed). En el compuesto, `State = Closed | Open`. Abierto y cerrado siempre se llaman Open y Closed, en todas las piezas; «expanded» solo aparece como el atributo de código `aria-expanded`. El Occupancy selector/trigger no tiene Hover.
- **Con límites**: una propiedad de variante aparte (`Limit = None | Min | Max`). En el límite, el control correspondiente queda `Disabled`.
- **Con variantes visuales**: `Variant` delante de `State` (`Variant=Primary, State=Hover`; el Button tiene `Variant = Primary | Secondary`). Se llama `Variant` y no `Type` porque en código `type` es un atributo de `<button>`: así la propiedad tiene el mismo nombre en Figma y en código (`variant`). Una propiedad que no es visual sino de función puede tener otro nombre, como `Type = Subtract | Add` en el Spin button/button.
- Las variantes se nombran `Propiedad=Valor, Propiedad=Valor`, en el orden en que se declaran las propiedades.

## Construcción

- Auto layout en todos los contenedores. Paddings y gaps **enlazados a `space/*`** (colección «Espaciado»: `space/0`=0, `/1`=4, `/2`=8, `/3`=12, `/4`=16, `/5`=20, `/6`=24, `/7`=32, `/8`=40, `/9`=48, `/10`=64). Incluye los ceros (`space/0`), como en Icon button y Spin button/button. Si un valor no está en la escala, **para y pregunta**.
- Usa instancias de los maestros que ya existen: Drawer usa Icon button y Drawer slot; Occupancy selector usa Occupancy selector/trigger y Occupancy selector/panel, que a su vez usa Spin button, Select, Button e Icon button.
- Si una pieza recibe contenido variable, crea un componente *slot* (`Drawer slot`: «Hueco para el contenido…») y exponlo con una propiedad instance swap `Content`.
- Los textos editables se exponen como propiedades de texto, y las partes opcionales como booleanas.
- Si una opción cambia la estructura (añade una pieza y mueve otras), es una **variante**, no una booleana. Ejemplo: `Range = False | True` en el Slider, que añade un segundo thumb y cambia el fill.
- **Cuidado con las propiedades de texto.** Una propiedad de texto tiene un solo valor por defecto para todo el set: al enlazarla, todas las variantes muestran ese texto (el Slider con `Range=True` enseña «150 €», no «100 € – 300 €»). Elige un valor por defecto que sirva para todas las variantes, o sobrescríbelo en las instancias de la ficha con `setProperties`.

### Detalles de la API que ya han fallado

- **Marco del set con wrap**: después de `combineAsVariants`, copia del set `Spin button/button` (`2099:47`) `layoutMode`, `layoutWrap`, paddings, gaps, strokes, `dashPattern` y `cornerRadius`. Para que salgan N columnas, fija el ancho en `64 + N × anchoVariante + (N − 1) × 24 + 2`. Sin esos 2 px de margen, el redondeo apila todas las variantes en una sola columna.
- **Piezas colocadas a mano dentro de un componente** (track, fill y thumbs del Slider): van en un frame sin auto layout (`Track area`), con `constraints`: STRETCH en el track y SCALE en el fill y los thumbs. Ese frame va dentro del auto layout del componente, con ancho FILL.
- **Anillo de focus**: `JSON.parse(JSON.stringify(focusSrc.effects))` conserva el enlace a las variables.

### Color

Enlaza los fills y strokes a la colección «Color». Patrones que ya se usan:

Leídos de los maestros de la página Componentes. Los nombres son los de la colección «Color», que son también los del código (`color/bg/action` → `--color-bg-action`).

| Parte | Enabled | Hover | Pressed / Open | Focus | Disabled |
|---|---|---|---|---|---|
| Button Primary: fondo | `color/bg/action` | `color/bg/action-hover` | `color/bg/action-pressed` | `color/bg/action` + anillo | `color/bg/disabled` |
| Button Primary: label | `color/text/inverse` | = | = | = | `color/text/disabled` |
| Button Secondary: fondo y borde | fill `color/bg/action-secondary`, borde `color/border/action` | fill `color/bg/action-secondary-hover` | fill `color/bg/action-secondary-hover` | fill `color/bg/action-secondary` + anillo | borde `color/border/disabled` |
| Button Secondary: label | `color/text/action` | = | = | = | `color/text/disabled` |
| Campo / trigger | fill `color/bg/surface`, borde `color/border/strong` | — | (Open) borde `color/border/focus` | — | fill `color/bg/disabled`, borde `color/border/default` |
| Label / valor del trigger | `color/text/secondary` / `color/text/primary` | — | (Open) label `color/text/accent` | — | `color/text/disabled` |
| Icon button | sin fill | fill `color/bg/subtle` | — | fill `color/bg/surface` + anillo | — |
| Control con borde (Spin button/button) | fill `color/bg/surface`, borde `color/border/accent` | fill `color/bg/subtle` | — | anillo | borde `color/border/default` |
| Iconos | `color/icon/secondary` (icon button, trigger) o `color/icon/accent` (spin button) | `color/icon/primary` | (Open) `color/icon/accent` | `color/icon/primary` | `color/icon/disabled` |

Un «—» significa que ese maestro no tiene ese estado. Si los maestros cambian, manda Figma: vuelve a leerlos y actualiza esta tabla.

Si necesitas un color que no está en «Color», **pregunta**. No uses primitivos: la colección `Primitivos` no tiene ámbitos, así que no sale en los selectores de Figma, y es a propósito.

### Tipografía

Usa los estilos de texto de producto (`heading/xl…sm`, `body/lg`, `body/md`, `body/md-strong`, `body/sm`, `body/sm-strong`, `caption`, `caption-strong`). Los estilos ya llevan enlazadas sus variables de «Tipografía». Los estilos `doc/*` son solo para la ficha, nunca para el componente.

### Focus

Es el anillo estándar del Button `State=Focus`: dos `DROP_SHADOW` sin desenfoque ni desplazamiento, una con spread 2 en `color/bg/surface` (la separación) y otra con spread 4 en `color/border/focus` (el anillo). El resultado es un anillo de 2 px separado 2 px. Lo más seguro es copiar los `effects` de la variante `Variant=Primary, State=Focus` (`2094:37297`) y conservar el enlace a las variables. Se aplica al elemento que recibe el focus (en el Spin button/button, al `Circle`).

### Tamaño y touch target

Los tamaños están en la colección **«Tamaños»** (ámbito WIDTH_HEIGHT), con los mismos nombres que en el código:

| Variable | Valor | Uso |
|---|---|---|
| `size/control/md` | 48 | Alto mínimo de los controles medianos: Button. |
| `size/control/lg` | 56 | Alto mínimo de los controles grandes: el trigger de los selectores. |
| `size/target-min` | 44 | Touch target mínimo: Icon button, Spin button/button y cualquier área táctil. |

- El alto del control va en **hug** con `minHeight` enlazado a su `size/*`, nunca con alto fijo: así el componente crece si el texto lo necesita, igual que en código. El padding vertical tiene que caber dentro del mínimo: en el Button, `space/3` (12 + 20 de interlineado + 12 = 44 ≤ 48).
- Si el elemento visible es más pequeño (el círculo de 32 px del Spin button/button), va centrado dentro de un área sin fill con `minWidth` y `minHeight` en `size/target-min`.
- Hoy solo el Button usa estos tokens. El trigger (56), el Icon button y el Spin button/button (44) todavía tienen el tamaño a mano: al tocarlos, enlázalos.

### Radios y bordes

Están en la colección local **«Radios y bordes»**, con los mismos nombres y valores que en el código:

| Variable | Valor | Ámbito | Uso en los maestros |
|---|---|---|---|
| `radius/0` | 0 | CORNER_RADIUS | Esquinas rectas. |
| `radius/4` | 4 | CORNER_RADIUS | — |
| `radius/8` | 8 | CORNER_RADIUS | Occupancy selector/trigger, `Field box` del Select y de Drawer content. |
| `radius/12` | 12 | CORNER_RADIUS | — |
| `radius/full` | 9999 | CORNER_RADIUS | Pills y círculos: Button, Icon button, `Circle` del Spin button/button, `Handle` del Slider thumb. |
| `border-width/1` | 1 | STROKE_FLOAT | Bordes de campos y controles. |
| `border-width/2` | 2 | STROKE_FLOAT | Bordes gruesos. El anillo de focus no es un borde: son effects. |

1. Enlaza el radio con `setBoundVariable('topLeftRadius', v)` (y las otras tres esquinas) y el grosor del trazo con `setBoundVariable('strokeWeight', v)` o los cuatro `stroke*Weight`.
2. Pills y círculos van a `radius/full`, no a un número a mano.
3. Si un radio o un grosor no está en la tabla, no lo inventes: escríbelo a mano y **avísalo en el resumen final**. Hoy solo quedan sin enlazar el `Track` y el `Fill` del Slider (2 px, que no está en la escala).

### Description

Todo `COMPONENT_SET` y todo `COMPONENT` suelto lleva `description` en español, en 1-3 frases:

- qué es y para qué sirve;
- los estados o variantes y qué cambia en cada uno;
- medidas clave (alto, touch target);
- rol o elemento HTML y nombre accesible, con un ejemplo entre «».

Ejemplos reales:

> Botón primario. Una sola acción principal por vista. Estados: Enabled, Hover, Pressed, Focus (anillo border/focus de 2px con 2px de separación) y Disabled (no recibe foco). Altura 48px; área táctil ≥ 44×44. Texto en body/md-strong, en minúsculas con mayúscula inicial y describiendo la acción.

> Botón solo con icono: área de 44×44. Necesita siempre nombre accesible (aria-label): «Cerrar», «Volver a Configura tu escapada».

> Hueco para el contenido de cada paso. Sustitúyelo con la propiedad Content del Drawer.
