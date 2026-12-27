# Checklist final

Pásala antes de abrir la PR. Si algo no se cumple, arréglalo o dilo en el resumen: nunca lo escondas.

## Contrato (APG)

- [ ] Has leído la página del patrón en la APG en esta sesión (no de memoria) y su ejemplo más cercano.
- [ ] `<Nombre>.a11y.ts` existe y se escribió antes que el componente.
- [ ] Tiene todas las teclas obligatorias de la APG, y las opcionales solo si están en la ficha de Figma.
- [ ] Tiene cada rol, estado y propiedad ARIA, con su elemento y sus valores.
- [ ] Dice a dónde va el focus en cada cambio (abrir, cerrar, borrar, deshabilitar).
- [ ] Los avisos de la APG están en `apgWarnings` y en `manualChecks`.
- [ ] El [plan de lector de pantalla](lector-pantalla.md) se escribió con el contrato: cada rol, estado, valor, cambio de focus y aviso tiene su prueba, con su prioridad.
- [ ] Has mirado la tabla Assistive Technology Support del ejemplo, o el resumen dice que no hay o no carga.
- [ ] Las diferencias con Figma se preguntaron y están en `figmaDifferences`.

## Componente

- [ ] Elemento nativo siempre que existe, y sin ARIA que repita lo que ya da.
- [ ] Cada fila del contrato está en el código: teclas, `aria-*` y manejo del focus.
- [ ] Props con los nombres de Figma en camelCase (la tabla de [componente.md](componente.md#props)), con JSDoc.
- [ ] Ningún estado de interacción (Hover, Pressed, Focus) es una prop.
- [ ] CSS solo con tokens. Si faltaba alguno, se ha preguntado.
- [ ] `:focus-visible` con el anillo estándar en todo lo que recibe el focus.
- [ ] Touch target de 44 × 44 px o más, con `size/*` como mínimo y sin `height` fijo.
- [ ] Sin alturas fijas en contenedores de texto; propiedades lógicas.
- [ ] `prefers-reduced-motion` si hay animaciones, y `forced-colors` si un estado se ve solo con fondos o sombras.
- [ ] Las piezas que ya existían se importan, no se rehacen.

## Stories

- [ ] Una story visible por cada valor de `Variant` (`Primary`, `Secondary`…), con controles: `variant`, `size`, `state` (si hay estados de interacción), `disabled`, `label`… en una sola lista, sin apartados. Ninguna story por estado ni por tamaño.
- [ ] `layout: 'centered'` en el `meta`.
- [ ] Una sola story `Teclado`, oculta (`tags: ['!dev']`), con `play` solo con teclado que comprueba cada fila del contrato.
- [ ] En el `meta`, `parameters.keyboard` (`contract.keyboard`) para la pestaña «Teclado» y `parameters.screenReader.steps` para la pestaña «Lector de pantalla».
- [ ] Story oculta `ScreenReader`: comprueba con el lector virtual las pruebas imprescindibles que se pueden automatizar, y llama a `virtual.stop()` en un `finally`.
- [ ] Las comprobaciones sin interés visual (`Disabled`, `AccessibleName`, medidas, casos de contenido) y las ilustraciones de la documentación llevan `tags: ['!dev']`; `AccessibleName` busca por rol y nombre.
- [ ] Las ilustraciones de la documentación son stories propias con valores fijos: no cambian al tocar los controles.
- [ ] axe no está desactivado en ningún sitio salvo, si acaso, una regla concreta en una story de No hagas, con su comentario.

## Documentación

- [ ] Orden: cabecera, botón con la tabla de props en una caja, Variantes, Tamaños, Estados, Anatomía, (Comportamiento), Uso, Accesibilidad y código. Todos los títulos en castellano. Sin sección API ni matriz.
- [ ] Tamaños: una sola fila, solo Primary, cada botón con su nombre. Estados: una fila por variante.
- [ ] Anatomía con `markers` copiados del Lienzo de Figma (punto, palito y número en el mismo sitio).
- [ ] Enlaces a la ficha de Figma y al patrón APG.
- [ ] Teclado y ARIA salen del contrato; los contrastes se calculan con `ContrastTable`.
- [ ] Todos los contrastes cumplen, o el que no cumple está en el resumen.
- [ ] Haz y No hagas con el componente real; No hagas muestra el error.
- [ ] La página usa solo tokens `--doc-*` (nada de `var(--space-…)` ni `var(--color-…)` de Figma fuera del componente) y todo el texto sale en Roboto (salvo el código y los componentes).
- [ ] Pruebas manuales al final de Accesibilidad y código.

## Comprobaciones

- [ ] `npm run lint` (tokens y contrato) sin errores.
- [ ] `npm run build` sin errores.
- [ ] `npx storybook tools test run <ficheros>`: todo pasa, sin fallos de axe.
- [ ] En Storybook, cada story se parece a la captura de Figma: tamaños, colores, tipografía, radios y focus.
- [ ] La página de documentación se ve bien, sin textos cortados ni tablas desbordadas.
- [ ] Panel **Tokens**: salen los tokens de la ficha, con los nombres de Figma en partes, variantes y estados (`parameters.tokens`), sin ninguno de más (ni de modos no activos).
- [ ] Panel **Teclado**: salen todas las teclas del contrato.
- [ ] Panel **Lector de pantalla**: el recorrido completo y «Ejecutar la prueba» anuncian lo que dice el contrato.

## Resumen para Paula

- Enlace a la PR y a la versión de prueba de Vercel.
- Patrón APG y enlace.
- Props y su relación con Figma.
- Decisiones: nombres, piezas, teclas opcionales.
- Avisos: contrastes justos, tokens que faltaban, diferencias con Figma, avisos de la APG.
- Pruebas manuales pendientes. Las de lector de pantalla, con su combinación de lector y navegador, y la tabla de resultados en la PR.
- «Usa la skill /ui-review para ver los componentes cambiados en Storybook».
