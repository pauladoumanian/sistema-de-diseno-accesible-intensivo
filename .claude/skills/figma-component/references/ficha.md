# Ficha del componente

Especificación medida sobre la ficha del **Button** (`2081:39045`), la plantilla que se duplica. Las del **Occupancy selector** (`2081:39481`) y el **Drawer** (`2109:405`) siguen el mismo patrón y añaden subsecciones.

Los nombres de capa y los títulos visibles van en castellano; el frame de cada sección se llama como su título («Variantes», «Anatomía»…). Mantén los nombres de capa exactos: la estructura se reconoce por ellos.

## Raíz

- Frame con el **nombre del componente** (`Button`, `Drawer`…), 1600 px de ancho, alto hug y `y = 0`.
- Auto layout vertical: padding 64 (`space/10`), gap 64 (`space/10`).
- Fill `color/bg/surface`.
- Las secciones son hijas directas, con ancho FILL (1472 px).

## Secciones, en orden

### 1. `Cabecera`

Vertical, gap 16.

| Capa | Contenido | Estilo | Color |
|---|---|---|---|
| `Componente` (texto) | «Componente» | `doc/body` | `color/text/primary` |
| `Título` (horizontal, gap 16) | texto con el nombre del componente | `doc/title` | `color/text/primary` |
| └ `Estado` (badge, **oculto**) | «Borrador · 0.1» · padding 4/8 · radio 6 | `doc/caption` | fill `color/badge/neutral/bg`, texto `color/badge/neutral/text` |
| descripción (texto) | una frase: para qué sirve y, si hace falta, cuándo usar otro componente | `doc/body-lg` | `color/text/secondary` |
| `Nota` (padding 8/16, radio 6, hug) | «El componente maestro está a la derecha de esta página.» Si hay varios: «Los componentes maestros (A, B y C) están a la derecha de esta página.» | `doc/body` | fill `color/bg/subtle`, texto `color/text/primary` |

### 2. `Variantes`

Vertical, gap 24.

1. Título «Variantes»: `doc/section`, `color/text/primary`.
2. Texto: cuántas variantes y estados tiene, y la lista de propiedades. `doc/body-lg`, `color/text/secondary`.
   - «Una variante, Primary, en cinco estados. Propiedades: Variant, State y Label (texto del label).»
   - «Dos variantes: primer paso y paso siguiente, que añade el button de volver. Propiedades: Back, Title, Step title, Show close y Content (el contenido de cada paso).»
3. `Matriz`: vertical, gap 16, FILL.
   - `Columnas`: horizontal, gap 16. Primero `espacio` (frame vacío de 140 × 1) y después un texto por columna (estado o valor), con ancho FILL, `doc/caption` y `color/text/secondary`.
   - Una fila por variante: horizontal, gap 16, alineada al centro en vertical. La capa se llama `Principal` en el Button; para otras filas usa el nombre de la variante en español. Lleva la etiqueta de la fila (texto de 140 px, `doc/caption`, `color/text/secondary`) y una `Celda` por columna.
   - `Celda`: horizontal, padding 32/16, radio 12, fill `color/bg/subtle`, FILL × FILL, contenido centrado. Dentro va **una instancia** del maestro en esa combinación.
   - Si hay más de ~5 columnas o las piezas son anchas, parte la matriz en dos `Matriz` seguidas (como el trigger del Occupancy selector).

### 2b. Subsecciones (solo en componentes compuestos)

Una por pieza, entre `Variantes` y `Anatomía`. La capa va en español (`Disparador`, `Botón de paso y contador`) y es vertical con gap 24.

- Título visible con el nombre de la pieza: el del componente si lo es («Trigger», «Select»), y si no, en castellano («Menores»). Estilo `doc/subsection`, `color/text/primary`.
- Texto: qué es la pieza, qué estados tiene, qué propiedades y alguna medida clave. `doc/body-lg`, `color/text/secondary`.
- Una o varias `Matriz` con la misma estructura que en Variantes.

### 3. `Anatomía`

Vertical, gap 24. Título «Anatomía» (`doc/section`).

`Anatomía`: horizontal, gap 48, centrada en vertical.

- `Lienzo`: frame **sin auto layout**, 712 de ancho (FILL), alto según el contenido (288 en el Button), radio 12, fill `color/bg/subtle`. Dentro van:
  - una instancia centrada del componente, en estado **Focus** (o el más completo, como `Open`), para que se vean todas las partes;
  - por cada parte, una `Línea` (rectángulo de 1 px de ancho, fill `color/bg/inverse`) que sale de la parte, una `Ellipse` de 6 × 6 en el punto de anclaje (`color/bg/inverse`) y un `Marcador N` al otro extremo;
  - las líneas son verticales y no se cruzan: los marcadores se reparten por encima y por debajo de la instancia.
- `Marcador N`: frame de 24 × 24, radio 12, fill `color/bg/inverse`, contenido centrado. El número va en `doc/micro-strong` y `color/text/inverse`.
- `Leyenda`: vertical, gap 20, FILL. Una `Parte N` por marcador:
  - horizontal, gap 16: `Marcador N` + `Frame` (vertical, gap 4, FILL);
  - nombre de la parte: `doc/body-strong`, `color/text/primary` (Label, Container, Focus ring, Trigger, Chevron, Panel, Scrim…);
  - explicación: `doc/caption`, `color/text/secondary`, ancho FILL. Dice qué es, la medida, el token o el estilo, y el motivo de accesibilidad. Ejemplo: «48 px de alto, así el touch target supera los 44 × 44 px. Fondo bg/action, que cambia en Hover, Pressed y Disabled.»
- Lo normal son entre 3 y 6 partes. El focus ring es una parte siempre que el componente recibe focus.

**Cómo colocar los marcadores (probado con el Slider):**

1. Guarda una `Línea`, una `Ellipse` y un `Marcador` del Lienzo como plantillas y borra el resto de hijos.
2. Mete la instancia y céntrala en el Lienzo. Si un hijo de la instancia tiene que verse en otro estado (por ejemplo un thumb en Focus), cámbialo con `swapComponent`.
3. Calcula cada punto de anclaje con `absoluteBoundingBox` del hijo, menos la posición absoluta del Lienzo (`absoluteTransform`).
4. Para cada parte, clona las tres plantillas:
   - la `Ellipse` va centrada en el anclaje;
   - el `Marcador` va arriba (`y = 28`, el centro) o abajo (`y = alto − 28`);
   - la `Línea` es vertical, de 1 px, entre el anclaje y el marcador.
5. Pon arriba las partes de la mitad superior y abajo el resto. Ordena los números de izquierda a derecha y, dentro de cada fila, deja al menos 32 px entre marcadores.
6. Borra las plantillas.

### 4. `Uso`

Vertical, gap 24. Título «Uso» (`doc/section`).

`Uso`: horizontal, gap 32. Contiene dos tarjetas, `Haz` y `No hagas` (añade más parejas en otra fila `Uso` si hace falta):

- La tarjeta es vertical, sin padding, radio 12, borde 1 px `color/border/default`, FILL × FILL.
- `Escenario`: horizontal, padding 48/24, gap 12, alto fijo de 200, fill `color/bg/subtle`, contenido centrado. Dentro, instancias del componente en una situación realista. En No hagas, el escenario **muestra el error**: el label en mayúsculas, el trigger sin label…
- `Texto`: vertical, padding 16/24/24/24, gap 8.
  - «Haz» en `color/feedback/success/content` o «No hagas» en `color/feedback/error/content`, con `doc/body-strong`;
  - la regla en `doc/body`, `color/text/primary`, ancho FILL.

### 5. `Accesibilidad y código`

Vertical, gap 24. Título «Accesibilidad y código» (`doc/section`).

`Guía`: horizontal **con wrap**, gap 32, y cuatro tarjetas de 720 de ancho fijo (2 × 2). Cada tarjeta es vertical, padding 24, gap 12, radio 12 y fill `color/bg/subtle`. El título visible de cada una va en castellano (`doc/body-strong`, `color/text/primary`) y el cuerpo en `doc/body`, `color/text/secondary`.

| Capa | Título | Contenido |
|---|---|---|
| `Nombre accesible` | Nombre accesible | De dónde sale el nombre (texto visible, `aria-labelledby`, `aria-label`), con un ejemplo entre «», y qué hacer cuando falta contexto. |
| `Teclado` | Teclado | Una fila `Tecla` por tecla o combinación: horizontal, gap 16, FILL, centrada en vertical. A la izquierda, un frame `Tecla` de 150 de ancho con el chip de la tecla (borde, `doc/caption`): «Tab», «Shift + Tab», «Enter or Space», «Esc», «Arrow Up / Down». A la derecha, la acción en `doc/body`. |
| `Estados` | Estados | La lista de estados y lo que pasa en cada uno, los **contrastes medidos** (4.77:1…) y el comportamiento del focus al abrir o cerrar. |
| `En código` | Código | `Código`: horizontal, padding 8/12, radio 6, fill `color/bg/surface`, borde 1 px `color/border/strong`. Dentro, el HTML mínimo en una línea (`doc/caption`, `color/text/primary`). Debajo, una nota en `doc/caption` y `color/text/secondary` sobre el elemento nativo y lo que hay que programar a mano si no se usa. |

## Espaciado

Los paddings y gaps de la ficha se escriben a mano en la plantilla, pero todos los valores están en la escala. Al crear una ficha nueva, enlaza cada padding (`paddingTop/Right/Bottom/Left`) e `itemSpacing` distinto de 0 de todos los frames de la ficha (**sin entrar en las instancias**) con esta tabla:

| Valor | Variable |
|---|---|
| 4 | `space/1` |
| 8 | `space/2` |
| 12 | `space/3` |
| 16 | `space/4` |
| 20 | `space/5` |
| 24 | `space/6` |
| 32 | `space/7` |
| 40 | `space/8` |
| 48 | `space/9` |
| 64 | `space/10` |

Se enlaza con `node.setBoundVariable('paddingTop', variable)`. Si aparece un valor que no está en la tabla, no lo cambies: avísalo en el resumen.

Ya se sabe que el chip de cada tecla (el `Frame` dentro de `Tecla`, en Teclado) tiene padding vertical 2, que no está en la escala. Se deja como está y se avisa, hasta que Paula decida.

Los radios de la ficha son 6 y 12. El 12 se enlaza a `radius/12`; el 6 no está en la escala, así que se deja a mano, como en las fichas que ya existen, y se avisa.

## Colocación en el lienzo

Cada componente ocupa una columna: la ficha (1600 de ancho) y, a su derecha (`ficha.x + 1700`), los maestros. Ejemplos: Button en x=0 con maestros en 1700; Drawer en 3118 con maestros en 4818; Occupancy selector en 6642 con maestros en 8342; Slider en 10200 con maestros en 11900. La ficha nueva va en el primer hueco libre a la derecha del todo, con un margen de 400 o más.
