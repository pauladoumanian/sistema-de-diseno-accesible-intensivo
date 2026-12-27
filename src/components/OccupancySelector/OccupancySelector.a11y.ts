import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Occupancy selector.
 * Fuente: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ y su ejemplo «Example Disclosure
 * Navigation Menu» (leídos el 21/12/2026), y la ficha del Occupancy selector en Figma (Comportamiento
 * y Accesibilidad y código).
 * El trigger abre un panel con varios controles, no una lista de opciones: es un Disclosure en
 * desktop. En mobile el panel es un Drawer (patrón Dialog (Modal)), con su propio contrato.
 * Dentro, cada pieza sigue su patrón: Spin button, Select y Button.
 */
export const contract: A11yContract = {
  component: 'Occupancy selector',
  pattern: { name: 'Disclosure (Show/Hide)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/' },
  element:
    'Trigger: <button type="button" aria-expanded aria-controls>. Panel en desktop: <div role="group" aria-label> justo después del trigger. Panel en mobile: el Drawer (<dialog> modal).',
  accessibleName:
    'El trigger se llama como su texto visible, label y value: «Viajeros 2 personas, 1 habitación». El panel se llama como el label: «Viajeros». Los spin buttons, por su label visible («Adultos», «Habitaciones»), con buttons «Quitar adulto» y «Añadir adulto». Cada «Eliminar» dice a quién: «Eliminar niño/a de 10 años», con texto oculto.',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al trigger y, con el panel abierto, recorre adultos, cada «Eliminar», el select, habitaciones y «Aplicar».', story: 'Teclado' },
    { keys: 'Shift + Tab', action: 'Recorre los mismos elementos hacia atrás.', story: 'Teclado' },
    { keys: 'Enter / Space', action: 'En el trigger, abre o cierra el panel. En «Eliminar» y «Aplicar», los activan.', story: 'Teclado' },
    { keys: 'Esc', action: 'Cierra el panel sin aplicar y devuelve el focus al trigger.', story: 'Teclado' },
    { keys: 'Arrow Up / Arrow Down', action: 'En un spin button, suman o restan uno (ver la ficha del Spin button).', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'aria-expanded', element: 'trigger', value: 'false con el panel cerrado, true abierto (Panel=Open en Figma).' },
    { attribute: 'aria-controls', element: 'trigger', value: 'El id del panel (desktop) o del drawer (mobile).' },
    { attribute: 'disabled', element: 'trigger', value: 'En State=Disabled: no se puede abrir ni recibe el focus.' },
    { attribute: 'aria-hidden', element: 'icono y chevron del trigger', value: 'true: son decorativos; el estado lo dice aria-expanded.' },
    { attribute: 'role="group"', element: 'panel (desktop)', value: 'Agrupa los controles, con aria-label igual al label del trigger: «Viajeros».' },
    { attribute: 'aria-describedby', element: 'spin buttons', value: 'El id de la descripción de la fila: «A partir de 18 años».' },
    { attribute: 'role="status"', element: 'mensaje', value: 'Regiones que ya están en la página: anuncian los límites («Máximo 8 personas por reserva») y los cambios de la lista con el total («Niño/a de 10 años, añadido. 3 personas en total.») sin mover el focus. El aviso de la lista acaba en un espacio duro uno sí y otro no, así el texto siempre cambia y se anuncia aunque se repita.' },
    { attribute: 'aria-valuetext', element: 'spin buttons', value: 'El valor con su unidad: «3 adultos», «1 habitación». Es también lo que se anuncia al pulsar − o +.' },
  ],
  focus: [
    'Al abrir en desktop, el focus se queda en el trigger. El panel va justo después en el código, así que el siguiente Tab entra en él.',
    'Al abrir en mobile, el Drawer lleva el focus a su button de cerrar y lo atrapa dentro; la página queda inerte.',
    'Al cerrar con «Aplicar» o con Esc, el focus vuelve al trigger. Si se cierra pulsando fuera, va a lo que se haya pulsado.',
    'Al salir del panel con Tab en desktop, el panel se cierra sin aplicar, para no tapar el elemento que recibe el focus.',
    'Al añadir un menor, el focus se queda en el select, que vuelve a «Añadir menor (de 0 a 17 años)».',
    'Al eliminar un menor, el focus va al «Eliminar» del siguiente; si no queda ninguno, al select.',
    'Al llegar a un límite no se pierde: los buttons − y + llevan aria-disabled. El select pasa a disabled, porque en ese momento no tiene el focus.',
  ],
  wcag: [
    { criterion: '1.3.1 Info and Relationships (A)', how: 'Labels, descripciones, el grupo del panel y la lista de menores (<ul>) están en el código.' },
    { criterion: '1.4.1 Use of Color (A)', how: 'Open cambia también el borde a 2 px y la dirección del chevron, no solo el color.' },
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'Todo el texto llega a 4.5:1 (ver Estados).' },
    { criterion: '1.4.10 Reflow (AA)', how: 'En pantallas estrechas el panel es un Drawer que ocupa el ancho y hace scroll en vertical.' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'Borde del trigger (border/strong) y anillo de focus (border/focus) con 3:1 o más.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Todo se hace con teclado.' },
    { criterion: '2.4.3 Focus Order (A)', how: 'El panel va detrás del trigger en el código y el focus vuelve al trigger al cerrar.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo de 2 px con :focus-visible en el trigger y en todos los controles del panel.' },
    { criterion: '2.4.11 Focus Not Obscured (Minimum) (AA)', how: 'El panel se cierra al salir de él con Tab: no tapa el elemento con focus.' },
    { criterion: '2.5.3 Label in Name (A)', how: 'El nombre del trigger es su texto visible; el de «Eliminar» empieza por «Eliminar».' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'Trigger de 56 px de alto, buttons y spin buttons con 44 × 44 px de área táctil.' },
    { criterion: '3.2.2 On Input (A)', how: 'El select dice «Añadir menor»: avisa de que elegir una edad añade al menor.' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: 'aria-expanded en el trigger; los controles del panel son nativos o siguen su patrón.' },
    { criterion: '4.1.3 Status Messages (AA)', how: 'Límites y cambios de la lista se anuncian con role="status".' },
  ],
  apgWarnings: [
    'El patrón Disclosure solo pide Enter y Space en el trigger. Esc y cerrar al salir con Tab vienen del ejemplo «Disclosure Navigation Menu» de la APG, que los usa para un desplegable que tapa la página (WCAG 1.4.13).',
  ],
  figmaDifferences: [
    'El texto del trigger (Value en Figma) no es una prop: se calcula con la ocupación («2 personas, 1 habitación»).',
    'Breakpoint no es una prop: por debajo de 768 px el panel es un Drawer, como el propio Drawer.',
    'Figma usa una sombra en el panel de desktop, pero no hay token de sombra: en código lleva un borde border/default. Falta decidir el token.',
    'Show child, Show baby y Show message son estados de la ocupación, no props: salen de los menores añadidos y de los límites.',
  ],
  manualChecks: [
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Tab hasta el trigger y Enter: se anuncian «Viajeros 2 personas, 1 habitación», que es un botón y que está contraído; al abrir, que está expandido.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Activar «Añadir adulto» y «Añadir habitación»: se anuncian «3 adultos» y «2 habitaciones», y el cursor no se mueve.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Añadir dos menores de la misma edad seguidos: cada vez se anuncia el aviso con el total de personas.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Eliminar un menor: se anuncia el aviso con el total y el elemento que recibe el focus, sin que uno corte al otro.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Llegar a 8 personas: se anuncia «Máximo 8 personas por reserva.».',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Esc con el panel abierto: se anuncia el trigger, contraído.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome, en menos de 768 px · Doble toque en el trigger: se anuncia «Viajeros», diálogo, y al deslizar no se lee lo de detrás.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome · Añadir un adulto y un menor solo con gestos: se anuncian los cambios.',
    'Recomendable · NVDA + Chrome y VoiceOver + Safari (macOS) · Entrar en el panel (desktop): se anuncia el grupo «Viajeros».',
    'Imprescindible · JAWS + Chrome, si hay licencia · Abrir, cambiar los adultos y aplicar: se anuncian el estado, el valor nuevo y, al cerrar, el trigger con la ocupación nueva.',
    'En mobile (menos de 768 px) el panel sube como un Drawer.',
    'En Chrome y Edge de Windows, las flechas sobre el select cerrado no añaden un menor por cada edad recorrida (ver la ficha del Select).',
    'Con zoom al 200 % y al 400 % el panel no se corta y no hay scroll horizontal.',
    'En Windows con alto contraste (forced-colors) se ven el borde del trigger, el borde del panel y el anillo de focus.',
  ],
}
