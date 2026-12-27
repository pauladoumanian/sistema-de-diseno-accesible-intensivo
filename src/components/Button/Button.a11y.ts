import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Button.
 * Fuente: https://www.w3.org/WAI/ARIA/apg/patterns/button/ (leída el 19/12/2026)
 * y la ficha del Button en Figma (Accesibilidad y código).
 */
export const contract: A11yContract = {
  component: 'Button',
  pattern: { name: 'Button', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/button/' },
  element: '<button type="button">',
  accessibleName:
    'Es el texto visible: «Continuar». Si necesita contexto (por ejemplo, varios buttons iguales en una lista), amplíalo con texto oculto dentro del button: «Continuar con la reserva». No uses aria-label para sustituir el texto visible: el nombre tiene que contenerlo.',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al button.', story: 'Teclado' },
    { keys: 'Shift + Tab', action: 'Vuelve al elemento anterior.', story: 'Teclado' },
    { keys: 'Enter / Space', action: 'Lo activa.', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'role', element: 'button', value: 'button, implícito en <button>: no se escribe.' },
    { attribute: 'disabled', element: 'button', value: 'En el estado Disabled. Equivale a aria-disabled="true" y además saca el button del orden del focus.' },
    { attribute: 'aria-describedby', element: 'button', value: 'Solo si hay un texto que describe la acción: el id de ese texto.' },
  ],
  focus: [
    'El focus se ve con el anillo estándar (2 px de border/focus separados 2 px) solo al llegar con teclado (:focus-visible).',
    'Al activarlo, el focus se queda en el button, salvo que la acción lleve a otro sitio: si abre un drawer, el focus entra en él y, al cerrarlo, vuelve a este button (lo hace el Drawer).',
    'Disabled no recibe el focus.',
  ],
  wcag: [
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'El label tiene 4.5:1 o más en todos los estados activos (ver States).' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'El borde de Secondary y el anillo de focus tienen 3:1 o más con el fondo.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Se activa con Enter y con Space: lo da el <button> nativo.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo de 2 px de border/focus con :focus-visible.' },
    { criterion: '2.5.3 Label in Name (A)', how: 'El nombre accesible es el texto visible o lo contiene.' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'Large mide 48 px de alto. Medium (40 px) y Small (32 px) se ven más bajos, pero su área táctil llega a 44 × 44 px, el mínimo del proyecto (más que los 24 × 24 px de la WCAG).' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: '<button> nativo: rol, nombre y estado disabled sin ARIA.' },
  ],
  apgWarnings: [],
  figmaDifferences: [],
  manualChecks: [
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Tab hasta el button: se anuncian «Continuar» y que es un botón, una sola vez.',
    'Imprescindible · NVDA + Chrome, modo lectura, y VoiceOver + Safari (macOS) · Leer con las flechas (VO + flechas en VoiceOver) hasta un button Disabled: se anuncian su nombre y que no está disponible.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome · Deslizar hasta el button y doble toque: se anuncian «Continuar» y que es un botón, y se activa.',
    'Recomendable · NVDA + Chrome y VoiceOver + Safari (macOS) · Con texto oculto: el nombre se oye seguido, «Continuar con la reserva», sin cortes ni repeticiones.',
    'Imprescindible · JAWS + Chrome, si hay licencia · Tab hasta el button y Enter: se anuncian «Continuar» y que es un botón, y se activa.',
    'Con zoom al 200 % y al 400 % el label no se corta ni se sale del button.',
    'En Windows con alto contraste (forced-colors) se ve el borde del button y el anillo de focus.',
    'Con espaciado de texto aumentado (WCAG 1.4.12) el label sigue entero.',
    'En un móvil táctil, Medium y Small se pulsan bien tocando justo encima o debajo del borde, y su área táctil no se solapa con la de otro control cercano.',
  ],
}
