## Sistema de diseño

Archivo de Figma: https://www.figma.com/design/iQsVtsnywiehO4ZO0g0xSk/Curso-intensivo-de-dise%C3%B1o-accesible---weAAAre--Copy-?node-id=2083-37415 (página «Foundations»).

- El diseño es la fuente de verdad y está en Figma.
- Usamos siempre los mismos nombres que en Figma, tanto en los tokens como en los componentes y en sus propiedades. En CSS, el nombre de cada token es la sintaxis de código de su variable en Figma (p. ej. `--color-text-primary`).
- Solo se usan tokens: nada de valores en crudo ni medidas escritas a mano. Lo comprueba la regla `ds/use-tokens` (en el CSS y en los `style={{}}`): pasa `npm run lint` antes de terminar. El mismo `npm run lint` comprueba que cada componente de `src/components` tiene su contrato APG, sus stories y su documentación. Si no hay token para lo que necesitas, no lo inventes: pregunta.
- La documentación de Storybook (páginas Docs, `spec.css`, `foundations.css`, `SpecBlocks` y las ilustraciones de las stories de Docs) tiene sus propios tokens `--doc-*`, en `src/components/docs/doc-tokens.css`: no son de Figma y no salen en Fundamentos. No uses en ella los tokens del sistema. Si falta un valor, añádelo a `doc-tokens.css`.
- Si el código y Figma no coinciden, pregunta antes de cambiar nada.
- «Stepper» y «Spin button» son el mismo componente, y el nombre es **Spin button**. Si en Figma, en el código o en un texto aparece «stepper», cámbialo a «Spin button» (sus partes: `Spin button/button` y `Spin button/value`).
- Para crear un componente nuevo en Figma (maestros y ficha), usa la skill `/figma-component`.
- Para pasar un componente de Figma a código (componente, stories y documentación en Storybook), usa la skill `/storybook-component`. Antes de escribir código busca su patrón en la APG y escribe su contrato de accesibilidad (`<Nombre>.a11y.ts`): un componente que no sigue la APG no se entrega.

Los tokens se editan en `src/tokens/tokens.json`; `npm run tokens` genera `src/tokens/tokens.css` (no lo edites a mano).

## Cómo se suben los cambios

Cada cambio que llega a `main` se publica automáticamente en Vercel (Storybook público), así que `main` solo cambia a través de una PR que revisa Paula.

- Nunca hagas commit ni push directamente a `main`.
- Trabaja en una rama nueva por cada cambio, súbela y abre una PR en GitHub con un resumen de qué cambia y cómo se ha comprobado.
- Vercel crea una versión de prueba de cada PR: incluye su enlace para revisarla.
- No unas (merge) la PR: la une Paula cuando la ha revisado.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
