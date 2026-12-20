// Contrato de accesibilidad de un componente.
// Cada componente tiene un <Nombre>.a11y.ts con su contrato, escrito a partir de su
// patrón en la APG (WAI-ARIA Authoring Practices Guide) antes que el código.
// Lo usan las stories (un test por tecla) y la documentación (tablas de teclado y ARIA).
// `npm run lint:a11y` comprueba que existe y que cada tecla tiene su story.

export type KeyBinding = {
  /** Tecla o combinación, como en la ficha de Figma: «Enter», «Shift + Tab», «Arrow Up / Arrow Down». */
  keys: string
  /** Qué hace, en una frase corta: «Lo activa.» */
  action: string
  /** Nombre exportado de la story que prueba esta tecla, p. ej. «KeyboardEnter». */
  story: string
  /** La APG la marca como opcional. */
  optional?: boolean
}

export type AriaAttribute = {
  /** Rol, estado o propiedad: «role», «aria-expanded», «disabled». */
  attribute: string
  /** Elemento o parte en la que va: «button», «Trigger», «Panel». */
  element: string
  /** Valor y cuándo cambia: «true al abrir, false al cerrar». */
  value: string
}

export type WcagCriterion = {
  /** Número, nombre y nivel: «2.4.7 Focus Visible (AA)». */
  criterion: string
  /** Cómo lo cumple el componente. */
  how: string
}

export type A11yContract = {
  /** Nombre del componente en Figma. */
  component: string
  /** Patrón de la APG, o null si el componente no tiene (y entonces, noPatternReason). */
  pattern: { name: string; url: string } | null
  noPatternReason?: string
  /** Elemento HTML o rol: «<button type="button">». */
  element: string
  /** De dónde sale el nombre accesible, con un ejemplo entre «». */
  accessibleName: string
  keyboard: KeyBinding[]
  aria: AriaAttribute[]
  /** Dónde está el focus y a dónde va al abrir, cerrar, borrar o deshabilitar. */
  focus: string[]
  wcag: WcagCriterion[]
  /** Avisos de la página de la APG («Warning», «Note»). */
  apgWarnings: string[]
  /** Diferencias entre Figma y la APG y lo que se decidió con Paula. */
  figmaDifferences: string[]
  /** Pruebas que axe y los tests no cubren y hay que hacer a mano. */
  manualChecks: string[]
}
