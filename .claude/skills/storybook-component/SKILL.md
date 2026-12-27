---
name: storybook-component
description: Pasa un componente del sistema de diseño de Figma a código React, con sus stories y su página de documentación en Storybook, después de buscar su patrón en la APG (WAI-ARIA Authoring Practices Guide) y aplicar todo el teclado y la especificación de accesibilidad que pide, con su plan de pruebas de lector de pantalla. Úsala cuando se pida «crea el componente X en Storybook», «pasa X a código», «implementa X», «haz las stories y la documentación de X» o cualquier componente de la página Componentes de Figma que tenga que llegar a código.
---

# Crear un componente en Storybook

El camino contrario a `/figma-component`: de la ficha y los maestros de Figma a un componente React con sus stories y su documentación. El resultado siempre es el mismo:

1. **Contrato de accesibilidad** (`<Nombre>.a11y.ts`): el patrón APG, el teclado, los roles, estados y propiedades ARIA, el focus y el **plan de pruebas de lector de pantalla**. Se escribe **antes** que el código.
2. **Componente** en `src/components/<Nombre>/`, con los nombres de Figma y solo tokens.
3. **Stories**: una visible por cada valor de `Variant` (`Primary`, `Secondary`…), cada una con controles para jugar con las props, y nada más en la barra lateral. Además, dos stories ocultas: `Teclado`, que prueba todas las filas del contrato, y `ScreenReader`, que comprueba lo que se anuncia. Sin fallos de axe. Nada de una story por estado ni por tamaño: esos se ven con los controles y en la documentación.
4. **Documentación**: una página MDX con la especificación del componente: botón con la tabla de props arriba, Variantes, Tamaños, Estados, Anatomía, Uso y Accesibilidad y código.
5. **Una PR**, como dice `AGENTS.md`.

Lee antes `AGENTS.md`: Figma es la fuente de verdad, mismos nombres, solo tokens y, si el código y Figma no coinciden, se pregunta.

## Reglas que no se saltan

- **La APG va antes que el código.** No escribas ningún fichero del componente (ni `.tsx`, ni `.css`, ni stories) hasta tener el contrato del paso 3.
- **La APG se lee, no se recuerda.** Abre la página del patrón en cada componente (WebFetch o, si no lo tienes, el agente `web-fetch`). Si no puedes leerla, para y avisa: no escribas el contrato de memoria.
- **HTML nativo primero.** Si un elemento nativo hace el trabajo (`<button>`, `<a>`, `<input type="range">`, `<dialog>`), se usa ese, sin ARIA que repita lo que ya da el elemento. Es la primera regla de ARIA.
- **Figma manda en el aspecto; la APG, en el comportamiento.** Si no coinciden, es el único motivo para parar: enseña la diferencia y pregunta (ver [apg.md](references/apg.md#figma-y-la-apg)). Todo lo demás se decide con las reglas de esta skill y se explica al final.
- **Un componente que no cumple su contrato no se entrega.** Si algo del contrato no se puede cumplir, dilo y pregunta: no lo escondas ni lo dejes para después.
- **Las pruebas con lectores reales no se dan por hechas.** El lector virtual no las sustituye: lo que no ha probado una persona se entrega como «Pendiente».
- **Solo tokens en el componente y en sus stories de componente.** La documentación (MDX, `SpecBlocks`, `spec.css` y las ilustraciones de las stories de Docs) usa sus **propios tokens `--doc-*`**, de `src/components/docs/doc-tokens.css`, no los de Figma. Si falta un token del sistema para el componente, para y pregunta (`AGENTS.md`).

## Datos fijos

- Archivo de Figma: `iQsVtsnywiehO4ZO0g0xSk` (la URL está en `AGENTS.md`).
- Página **Componentes**: `2081:38768`. Cada componente es una columna: la ficha (frame de 1600 px con un hijo `Cabecera`) y, a su derecha, los maestros.
- Página **Brief y matriz de requisitos**: `2081:38769`.
- Cómo está hecha la ficha y qué contiene cada sección: [ficha.md](../figma-component/references/ficha.md). Cómo se escriben los textos: [redaccion.md](../figma-component/references/redaccion.md).
- APG: `https://www.w3.org/WAI/ARIA/apg/patterns/<slug>/`. La lista de patrones está en [apg.md](references/apg.md).

## Pasos

### 1. Prepara las herramientas

- Invoca `/component-docs` y `/write-stories`, como pide `AGENTS.md`, y ejecuta `npx storybook skills write-stories` en un comando aparte. Sus reglas (CSF Factories, `preview.meta`, sin `title`…) mandan sobre cualquier ejemplo de esta skill.
- Con `/component-docs`, comprueba qué componentes existen ya en código. Si el componente nuevo usa una pieza que ya existe (un Button dentro de un Drawer), se importa, no se rehace.
- Carga `figma:figma-design-to-code`: es obligatoria antes de `get_design_context`. Llama a `create_session` con el fileKey y reutiliza el `sessionId`.
- Trabaja en una rama nueva (`AGENTS.md`).

### 2. Lee Figma

Sin escribir nada en Figma:

- **Maestros**: `get_design_context` del `COMPONENT_SET` (con captura) y `get_variable_defs`. Apunta propiedades y valores, la matriz de estados, medidas, tokens de cada parte y estilos de texto.
- **Ficha**: lee las secciones Variantes, Anatomía, Uso y Accesibilidad y código (`get_metadata` y `get_design_context` de cada una). De Accesibilidad y código saca el nombre accesible, las teclas, los estados con sus contrastes y el HTML mínimo.
- **Matriz de requisitos**: las filas que afectan al componente.
- Si es compuesto, haz una lista de piezas, de la más pequeña a la más grande. Cada pieza con estados propios es un componente con sus stories; las piezas sin estados pueden ser partes internas.

Si al componente le falta la ficha o algún dato, para y pregunta: sin ficha no hay especificación que comprobar.

### 3. Escribe el contrato de accesibilidad (APG)

Sigue [apg.md](references/apg.md). En resumen:

1. Elige el patrón APG con la tabla de [apg.md](references/apg.md#patrones). Si ninguno encaja, o hay dos posibles, para y pregunta.
2. Lee la página del patrón entera: About This Pattern (con sus avisos), Keyboard Interaction y WAI-ARIA Roles, States, and Properties. Abre el ejemplo más cercano al componente para ver el manejo del focus.
3. Escribe `src/components/<Nombre>/<Nombre>.a11y.ts` con el formato de [apg.md](references/apg.md#el-contrato).
4. Escribe el plan de pruebas de lector de pantalla con [lector-pantalla.md](references/lector-pantalla.md): saca las pruebas de la APG y de su tabla de soporte (Assistive Technology Support), decide cuáles comprueba la story `ScreenReader` y pon las que necesitan un lector real en `manualChecks`.
5. Compara el contrato con la ficha de Figma. Si no coinciden, **para y pregunta**. Si coinciden, sigue sin esperar.

### 4. Escribe el componente

Sigue [componente.md](references/componente.md): estructura de carpetas, nombres de las props, CSS con tokens, estados con pseudoclases y focus. Cada fila del contrato tiene que estar en el código.

### 5. Escribe las stories

Sigue [stories.md](references/stories.md): una story visible por valor de `Variant`, con controles (`variant`, `size`, `state`, `disabled`, `label`…); en el `meta`, los pasos del lector, que salen en la pestaña «Lector de pantalla»; una sola story `Teclado`, oculta, que prueba todas las filas de `keyboard` del contrato; una story oculta `ScreenReader` con la parte automática del plan de lector de pantalla; y todo lo demás (`Disabled`, `AccessibleName`, ilustraciones de la documentación) oculto con `tags: ['!dev']`. axe ya falla de verdad (`a11y.test: 'error'` en `.storybook/preview.tsx`).

### 6. Escribe la documentación

Sigue [docs.md](references/docs.md): `<Nombre>.mdx` con el botón y la tabla de props arriba (una sola caja), y después Variantes, Tamaños, Estados, Anatomía, Uso y Accesibilidad y código. No hay sección API ni matriz de variantes × estados. La tabla de teclado y la de ARIA salen del contrato, así la documentación y los tests no se separan.

Añade también su tarjeta a la portada: `ComponentCards`, en `src/components/docs/Cover.tsx` (y su nombre en la story `Components` de `Cover.stories.tsx`).

### 7. Comprueba

Pasa [checklist.md](references/checklist.md):

- `npm run lint` y `npm run build` sin errores.
- `npx storybook tools test run <ficheros>`: todas las stories pasan, sin fallos de axe.
- Abre Storybook (`preview_start` con `storybook`) y compara cada story con la captura de Figma: tamaños, colores, tipografía, focus.
- Mira los paneles de abajo: **Tokens** (la tabla dice en qué parte, variante y estado sale cada token: tiene que coincidir con la ficha, sin tokens de más) y **Lector de pantalla** (el recorrido completo y «Ejecutar la prueba» anuncian lo que dice el contrato). Los paneles forman parte del manager: tras tocar `.storybook/ds-panels/` hay que reiniciar Storybook.
- Repasa el contrato fila por fila contra el código y las stories, y el plan de lector de pantalla: cada prueba está en `ScreenReader` o en `manualChecks`.

Arregla lo que falle y repite solo lo que haya cambiado.

### 8. Cierra

- Sube la rama y abre la PR (`AGENTS.md`) con el resumen, cómo se ha comprobado, el enlace de la versión de prueba de Vercel y la [tabla de resultados](references/lector-pantalla.md#cómo-se-apunta-el-resultado) de las pruebas con lectores reales, en «Pendiente».
- Resume para Paula:
  - el patrón APG y el enlace;
  - las props y su relación con las propiedades de Figma;
  - las decisiones que has tomado (nombres, piezas, teclas opcionales de la APG que has puesto o no);
  - los avisos: contrastes justos, tokens que faltaban, diferencias con Figma, avisos de la APG;
  - **las pruebas manuales** que siguen pendientes, porque axe y los tests no las cubren (lector de pantalla, zoom, móvil táctil…). Salen de `manualChecks` del contrato.
- Usa la skill `/ui-review` para enseñar los componentes cambiados en Storybook (`AGENTS.md`).
- Si tuviste que sortear algo de las herramientas de Figma, llama a `send_feedback`.
