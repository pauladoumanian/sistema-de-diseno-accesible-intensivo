---
name: figma-component
description: Crea un componente nuevo del sistema de diseño en Figma, con sus componentes maestros y su ficha de documentación (Cabecera, Variants, Anatomy, Usage, Accessibility & code), siguiendo el patrón de las fichas que ya existen. Úsala cuando se pida «crea el componente X en Figma», «añade un componente al sistema de diseño», «haz la ficha de X» o cualquier componente nuevo para la página Componentes.
---

# Crear un componente en Figma

Receta para añadir un componente al sistema de diseño en Figma. El resultado siempre es el mismo:

1. **Componentes maestros**: uno por pieza, a la derecha de la ficha.
2. **Ficha**: la documentación del componente, igual que las de Button, Drawer y Occupancy selector.

Figma es la fuente de verdad. Lee antes `AGENTS.md`: mismos nombres que en Figma, solo tokens y, si algo no cuadra, se pregunta.

## Datos fijos

- Archivo: `iQsVtsnywiehO4ZO0g0xSk` (la URL está en `AGENTS.md`).
- Página **Componentes**: `2081:38768`.
- Ficha que sirve de plantilla: **Button** `2081:39045`. Es el frame de 1600 px llamado «Button» que tiene un hijo `Cabecera`. Si el id cambia, búscala por eso.
- Ejemplos de componentes compuestos: **Occupancy selector** `2081:39481` y **Drawer** `2109:405`.
- Fuente de requisitos de accesibilidad: página **Brief y matriz de requisitos** (`2081:38769`).

## Cómo se trabaja

- **Directo a Figma.** No propongas un brief ni esperes confirmación: decide con las reglas de esta skill, construye y explica después qué has decidido. Pregunta solo si no sabes qué hace el componente, o si falta un token que hace falta.
- **Solo Figma.** No escribas código ni stories. Al terminar, ofrece pasar a código y Storybook (ese flujo está en `AGENTS.md`).
- **Nada en crudo.** Colores, tipografía, paddings y gaps van enlazados a variables o estilos. Los radios siguen la regla de [maestro.md](references/maestro.md#radios).

## Pasos

### 1. Prepara las herramientas

- Carga `figma:figma-use` y `figma:figma-generate-library`. Son obligatorias antes de cualquier `use_figma`. En las llamadas que escriben, pasa `skillNames: "figma-use,figma-generate-library"`.
- Llama a `create_session` con el fileKey y reutiliza el `sessionId` en todas las llamadas.

### 2. Inspecciona sin escribir nada

Con una o dos llamadas de lectura a `use_figma`, en la página Componentes:

- **Hueco libre**: el borde derecho del nodo más a la derecha de la página (`x + width`). La ficha nueva irá en `xLibre + 400`, redondeado a una cifra limpia.
- **Maestros que se pueden reutilizar**: todos los `COMPONENT_SET` y `COMPONENT` de la página (Button, Icon button, Stepper, Drawer slot…). Si el componente nuevo necesita una pieza que ya existe, se usa una instancia y no se redibuja.
- **Variables**: los nombres de las colecciones «Color» y «Espaciado» (solo nombres; nada de `valuesByMode` en masa).
- **Estilos de texto**: los `doc/*` (para la ficha) y los de producto (`heading/*`, `body/*`, `caption*`) para el componente.
- **Radios de la librería**: localiza una instancia con `border-radius/small` o `border-radius/medium` enlazado (las variantes de Button y Occupancy trigger los usan) y guarda esas variables con `getVariableByIdAsync`. Vienen de la librería externa «Tokens».
- **Requisitos**: lee en la matriz de requisitos las filas que afectan a este componente.

Si al componente le falta un color o un estilo, **para y pregunta**. No crees variables nuevas por tu cuenta.

### 3. Decide el componente

Con [maestro.md](references/maestro.md) decide, sin preguntar:

- el nombre, en inglés y en Sentence case;
- las piezas: si es compuesto, un maestro por pieza, de la más pequeña a la más grande;
- las propiedades y la matriz de estados;
- la anatomía: qué partes se numeran;
- el rol ARIA, el nombre accesible y el teclado.

### 4. Construye los maestros

Sigue [maestro.md](references/maestro.md). En resumen:

- Colócalos en `x = ficha.x + 1700`, de arriba abajo, y deja 48 px o más entre sets.
- Cada set va dentro de su marco de component set con el mismo nombre (padding 32, gap 24, borde punteado): ese marco no se enlaza a variables.
- Usa auto layout; padding y gap enlazados a `space/*`; colores de «Color»; texto con estilos de producto.
- Focus: el anillo estándar. Touch target ≥ 44 × 44 px.
- Todas las propiedades llevan nombre (nunca `Property 1`) y cada set o componente suelto lleva su `description`.

### 5. Construye la ficha

Sigue [ficha.md](references/ficha.md) y [redaccion.md](references/redaccion.md).

1. Duplica la ficha del Button (`clone()`), ponle el nombre del componente y colócala en el hueco libre, con `y = 0`.
2. Pon `placeholder = true` en las secciones mientras las rellenas y quítalo al terminar cada una.
3. Sustituye los textos (cargando las fuentes antes) y cambia las instancias de Button por instancias de los maestros nuevos (`swapComponent` o instancias nuevas).
4. Añade o quita filas, celdas, marcadores, partes de la leyenda, teclas y escenarios según haga falta. Para añadir uno, duplica un hermano que ya exista, así conserva estilos y variables.
5. Si el componente es compuesto, añade una subsección por pieza entre `Variants` y `Anatomy`.
6. **Enlaza el espaciado de la ficha.** Recorre la ficha (sin entrar en las instancias) y enlaza cada padding e `itemSpacing` distinto de 0 con la tabla valor → `space/*` de [ficha.md](references/ficha.md#espaciado). Si un valor no está en la tabla, avisa.
7. El badge `Estado` («Borrador · 0.1») sigue oculto.

### 6. Comprueba

Pasa [checklist.md](references/checklist.md): una captura de la ficha y otra de los maestros, más una lectura que liste fills, textos, paddings y gaps sin enlazar. Arregla lo que falle con un cambio puntual y repite la captura solo si cambió algo.

### 7. Cierra

- Da el enlace al nodo de la ficha: `https://www.figma.com/design/iQsVtsnywiehO4ZO0g0xSk/?node-id=<id con guion>`.
- Resume las piezas creadas, sus propiedades y las decisiones que has tomado (nombres, estados, valores que no estaban en la escala, radios a mano). Así Paula puede corregir.
- Ofrece el siguiente paso: pasar el componente a código y Storybook.
- Si tuviste que sortear algo de la herramienta de Figma, llama a `send_feedback`.
