import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Select.
 * Fuente: la ficha del Occupancy selector en Figma (subsección Select y Accesibilidad y código).
 * Es un <select> nativo: la APG no tiene patrón para él (sus patrones Listbox y Combobox son para
 * cuando no basta el nativo, y la tabla de la skill remite al <select>). Los selects del sistema
 * son siempre nativos.
 */
export const contract: A11yContract = {
  component: 'Select',
  pattern: null,
  noPatternReason:
    'Es un <select> nativo: el navegador da el rol, el teclado, la lista de opciones y su versión táctil. Los patrones Listbox y Combobox de la APG son para cuando el nativo no basta.',
  element: '<select> nativo, con la primera opción vacía y las opciones agrupadas en <optgroup> si hace falta.',
  accessibleName:
    'El texto que se ve en el campo, que es la opción vacía: «Añadir menor (de 0 a 17 años)». Se da con aria-label con ese mismo texto, así el nombre contiene lo que se ve. La ayuda («Selecciona la edad que tendrá al final de la estancia») se enlaza con aria-describedby.',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al select.', story: 'Teclado' },
    { keys: 'Shift + Tab', action: 'Vuelve al elemento anterior.', story: 'Teclado' },
    {
      keys: 'Arrow Up / Arrow Down',
      action: 'Cambian la opción. En algunos navegadores lo hacen con la lista cerrada y lanzan un change en cada paso.',
      story: 'Teclado',
    },
    { keys: 'Enter / Space', action: 'Abren la lista del sistema; con la lista abierta, Enter elige la opción marcada.', story: 'Teclado' },
    { keys: 'Esc', action: 'Cierra la lista sin elegir.', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'role', element: 'select', value: 'combobox (sin multiple) o listbox, implícito en <select>: no se escribe.' },
    { attribute: 'aria-label', element: 'select', value: 'El mismo texto que se ve en el campo (prop label).' },
    { attribute: 'aria-describedby', element: 'select', value: 'El id de la ayuda (prop helperText), solo si hay ayuda.' },
    { attribute: 'disabled', element: 'select', value: 'En el estado Disabled: deja de recibir el focus.' },
    { attribute: 'aria-hidden', element: 'chevron', value: 'true: el chevron es decorativo.' },
  ],
  focus: [
    'El select recibe el focus con Tab y se ve con el anillo estándar (2 px de border/focus separados 2 px) solo con :focus-visible.',
    'Al elegir una opción, el focus se queda en el select.',
    'Disabled lo saca del orden del focus.',
  ],
  wcag: [
    { criterion: '1.3.1 Info and Relationships (A)', how: 'El nombre y la ayuda están en el código (aria-label y aria-describedby); los grupos de opciones, en <optgroup>.' },
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'El texto del campo (text/secondary) y la ayuda superan 4.5:1 sobre bg/surface (ver Estados).' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'El borde (border/strong) y el chevron superan 3:1 sobre bg/surface.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Todo lo da el <select> nativo.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo de 2 px de border/focus con :focus-visible.' },
    { criterion: '2.5.3 Label in Name (A)', how: 'El nombre accesible es el mismo texto que se ve.' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'El campo mide como mínimo 48 px de alto (size/control/md).' },
    { criterion: '3.2.2 On Input (A)', how: 'Si elegir una opción hace algo (añadir un menor), el texto del campo lo avisa antes: «Añadir menor».' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: 'Rol, nombre y valor los da el <select> nativo.' },
  ],
  apgWarnings: [],
  figmaDifferences: [
    'En Figma el texto del campo es la propiedad Value. En código se llama label, porque value es el valor del <select> (la opción elegida) y no el texto que se ve.',
    'Show helper no es una prop: la ayuda se ve si hay helperText.',
    'Figma no dibuja la lista abierta: es la del sistema (Select/native list es solo una ilustración).',
  ],
  manualChecks: [
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Tab hasta el select: se anuncian «Añadir menor (de 0 a 17 años)», que es un desplegable y la ayuda.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Abrir la lista, bajar con Arrow Down y elegir con Enter: se anuncia cada opción y, al cerrar, la elegida.',
    'Recomendable · NVDA + Chrome y VoiceOver + Safari (macOS) · Recorrer la lista abierta: al cambiar de grupo se anuncia «Bebés (de 0 a 23 meses)» o «Niños (de 2 a 17 años)».',
    'Imprescindible · NVDA + Chrome, modo lectura, y VoiceOver + Safari (macOS) · Leer con las flechas (VO + flechas en VoiceOver) hasta el select Disabled: se anuncian su nombre y que no está disponible.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome · Doble toque en el select: se abre el selector del sistema, se anuncian las opciones y se puede elegir una.',
    'Imprescindible · JAWS + Chrome, si hay licencia · Tab hasta el select y elegir una opción: se anuncian el nombre, la ayuda y la opción elegida.',
    'En Chrome y Edge de Windows, con la lista cerrada, Arrow Down cambia la opción y lanza un change en cada paso: si elegir hace algo, comprueba que no se dispara sin querer.',
    'Con zoom al 200 % y al 400 % el texto del campo y la ayuda no se cortan.',
    'En Windows con alto contraste (forced-colors) se ven el borde, el chevron y el anillo de focus.',
  ],
}
