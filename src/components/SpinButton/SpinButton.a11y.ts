import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Spin button.
 * Fuente: https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/ y su ejemplo
 * https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/examples/quantity-spinbutton/
 * (leídos el 20/12/2026) y la ficha del Spin button en Figma (Accesibilidad y código).
 */
export const contract: A11yContract = {
  component: 'Spin button',
  pattern: { name: 'Spinbutton', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/' },
  element:
    '<input type="text" role="spinbutton" inputmode="numeric"> con dos <button type="button" tabindex="-1">. No usa <input type="number">: el campo de texto con role="spinbutton" es el que lleva el ejemplo de la APG.',
  accessibleName:
    'El campo se llama con su label: visible (aria-labelledby) o, si no lo hay, aria-label con el texto de la prop label: «Adultos». Cada button dice la acción y a qué label se refiere: «Disminuir Adultos» y «Aumentar Adultos» (o el texto que se pase en decreaseLabel e increaseLabel: «Quitar adulto»). Nunca solo «−» o «+»: los símbolos son decorativos y llevan aria-hidden. Si el número solo no basta, valueText da aria-valuetext con la unidad: «2 adultos».',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al campo. Los buttons − y + no reciben focus con Tab.', story: 'Teclado' },
    { keys: 'Shift + Tab', action: 'Vuelve al elemento anterior.', story: 'Teclado' },
    {
      keys: 'Arrow Up',
      action: 'Suma un paso. En el máximo no hace nada: el valor no da la vuelta.',
      story: 'Teclado',
    },
    {
      keys: 'Arrow Down',
      action: 'Resta un paso. En el mínimo no hace nada: el valor no da la vuelta.',
      story: 'Teclado',
    },
    { keys: 'Home', action: 'Lleva el valor al mínimo, si hay mínimo.', story: 'Teclado' },
    { keys: 'End', action: 'Lleva el valor al máximo, si hay máximo.', story: 'Teclado' },
    { keys: 'Page Up', action: 'Suma un paso grande (largeStep).', story: 'Teclado', optional: true },
    { keys: 'Page Down', action: 'Resta un paso grande (largeStep).', story: 'Teclado', optional: true },
  ],
  aria: [
    { attribute: 'role', element: 'campo (input)', value: 'spinbutton. El campo es el único elemento del componente que recibe el focus con Tab.' },
    { attribute: 'aria-valuenow', element: 'campo', value: 'El valor actual, siempre. Se actualiza en cada cambio, también cuando se escribe un número válido.' },
    { attribute: 'aria-valuemin', element: 'campo', value: 'El mínimo (prop min). Solo si hay mínimo.' },
    { attribute: 'aria-valuemax', element: 'campo', value: 'El máximo (prop max). Solo si hay máximo.' },
    { attribute: 'aria-valuetext', element: 'campo', value: 'El valor con su unidad (prop valueText), solo si el número no se entiende solo: «2 adultos».' },
    { attribute: 'aria-labelledby / aria-label', element: 'campo', value: 'aria-labelledby con el id del label visible; si no hay label visible, aria-label con la prop label.' },
    { attribute: 'aria-invalid', element: 'campo', value: 'true mientras el número escrito está fuera de rango (se corrige al salir del campo) o cuando quien usa el componente pasa error por una regla externa.' },
    { attribute: 'aria-errormessage', element: 'campo', value: 'El id del mensaje de error, solo con la prop error. El mensaje lleva role="alert" para que se anuncie al aparecer (axe lo exige).' },
    { attribute: 'readonly / disabled', element: 'campo', value: 'En solo lectura el campo no se edita pero sigue recibiendo el focus y responde a las teclas; Disabled lo saca del orden del focus.' },
    { attribute: 'aria-label', element: 'button − y +', value: 'La acción y el objeto: «Disminuir Adultos», «Aumentar Adultos».' },
    { attribute: 'aria-controls', element: 'button − y +', value: 'El id del campo, que es el elemento cuyo valor cambian.' },
    { attribute: 'tabindex="-1"', element: 'button − y +', value: 'Los saca del orden de Tab (el teclado ya lo cubre el campo) pero siguen siendo enfocables al tocarlos o con control por voz.' },
    { attribute: 'aria-disabled="true"', element: 'button − y +', value: 'El − en el mínimo y el + en el máximo. No es disabled: así siguen siendo enfocables y no se pierde el focus al llegar al límite. Con Disabled del componente sí se usa disabled.' },
    { attribute: 'aria-hidden="true"', element: 'símbolo − y +', value: 'Son decorativos: el nombre lo da aria-label.' },
    { attribute: 'role="status" (aria-live="polite")', element: 'región oculta', value: 'Anuncia el valor nuevo cuando cambia con los buttons, porque el focus no está en el campo: con su unidad si hay valueText («3 adultos»), o solo el número. Se vacía a los 2 s.' },
  ],
  focus: [
    'El único elemento que recibe el focus con Tab es el campo; en la APG el focus permanece en el campo durante la operación.',
    'Con :focus-visible en el campo, el anillo estándar de border/focus (2 px) rodea todo el componente, como en la variante Focus de Figma.',
    'Los buttons − y + no se enfocan con Tab. Al pulsarlos con ratón o toque, el focus no se mueve al campo (no abre el teclado del móvil): el valor nuevo se anuncia con la región role="status".',
    'Al llegar al mínimo o al máximo el button correspondiente pasa a aria-disabled y no se pierde el focus.',
    'Disabled saca el campo y los buttons del orden del focus.',
  ],
  wcag: [
    { criterion: '1.3.1 Info and Relationships (A)', how: 'role="spinbutton" con aria-valuenow, aria-valuemin y aria-valuemax; el label se asocia con aria-labelledby o aria-label.' },
    { criterion: '1.4.1 Use of Color (A)', how: 'El estado Error no depende solo del rojo: lleva mensaje de texto, aria-invalid y un anillo de 2 px.' },
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'El valor y el mensaje de error tienen 4.5:1 o más (ver States).' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'El borde y el símbolo de los buttons y los anillos de Focus y Error tienen 3:1 o más sobre blanco.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Todo se hace con el campo: flechas, Home, End y, si se quiere, Page Up y Page Down.' },
    { criterion: '2.4.3 Focus Order (A)', how: 'Un solo punto de Tab; los buttons no añaden paradas.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo de border/focus de 2 px con :focus-visible.' },
    { criterion: '2.5.3 Label in Name (A)', how: 'Los símbolos − y + no son texto visible; el nombre de cada button contiene el label.' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'Cada button mide 44 × 44 px (size/target-min), aunque el círculo se vea de 32 px.' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: 'Rol, nombre y valor (aria-valuenow) expuestos en el campo.' },
    { criterion: '4.1.3 Status Messages (AA)', how: 'El cambio con los buttons se anuncia con una región role="status", sin mover el focus.' },
  ],
  apgWarnings: [
    'Si el campo permite editar el valor, el JavaScript no debe capturar las teclas de edición de texto del navegador (cursor, selección, borrar): solo se atienden las flechas, Home, End y Page Up / Down.',
    'Home y End solo llevan al mínimo y al máximo si existen; sin ellos, el campo conserva su comportamiento de texto.',
  ],
  figmaDifferences: [
    'La ficha dice que los buttons se desactivan en el límite. En código llevan aria-disabled="true", como el ejemplo de la APG, en vez de disabled: así siguen siendo enfocables al tocar y no se pierde el focus. Visualmente es el mismo estado Disabled de Figma.',
    'La APG da nombre a los buttons con title; aquí se usa aria-label, que da el mismo nombre accesible. No hay tooltip al pasar el ratón.',
    'Page Up y Page Down son opcionales en la APG y están en la ficha (paso grande); por eso están, con la prop largeStep.',
    'La ficha decía que el mensaje de error se enlaza con aria-describedby; la APG usa aria-errormessage junto con aria-invalid. Se usa aria-errormessage y hay que corregir la ficha.',
  ],
  manualChecks: [
    'Imprescindible · NVDA + Chrome, modo foco, y VoiceOver + Safari (macOS) · Tab hasta el campo: se anuncian «Adultos», que es un control de número y su valor.',
    'Imprescindible · NVDA + Chrome, modo foco, y VoiceOver + Safari (macOS) · Arrow Up y Arrow Down en el campo: se anuncia el valor nuevo, una sola vez.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Activar «Aumentar Adultos» desde el cursor del lector: se anuncia el valor nuevo y el cursor no se mueve.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome · Doble toque en «Aumentar Adultos» y «Disminuir Adultos»: se anuncia el valor nuevo, sin abrir el teclado ni mover el cursor. El valor se puede cambiar sin teclado.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · En el mínimo y en el máximo: el button se anuncia como no disponible y el valor no cambia al pulsarlo.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Con error: se anuncia «Mínimo 1 adulto.» al aparecer y, al volver al campo, que no es válido.',
    'Recomendable · NVDA + Chrome y VoiceOver + Safari (macOS) · En el campo: se anuncian el mínimo y el máximo.',
    'Imprescindible · JAWS + Chrome, si hay licencia · Tab hasta el campo y Arrow Up: se anuncian «Adultos», su valor y el valor nuevo.',
    'Con control por voz (Voice Control, Dragon) se puede decir «Pulsa Aumentar Adultos».',
    'Con zoom al 200 % y al 400 % el valor y el mensaje de error no se cortan.',
    'En Windows con alto contraste (forced-colors) se ven el borde de los buttons, el anillo de Focus y el de Error.',
    'En un móvil táctil, el campo abre el teclado numérico y los buttons no tienen su área táctil solapada con la de otro control cercano.',
  ],
}
