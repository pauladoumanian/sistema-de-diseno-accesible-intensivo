import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Drawer.
 * Fuente: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (leída el 20/12/2026),
 * su ejemplo «Modal Dialog Example» y la ficha del Drawer en Figma (Accessibility & code).
 * El botón de cerrar y el de volver siguen el patrón Button.
 */
export const contract: A11yContract = {
  component: 'Drawer',
  pattern: { name: 'Dialog (Modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
  element: '<dialog> abierto con showModal()',
  accessibleName:
    'El dialog se llama como su title visible: «Disponibilidad» (aria-labelledby apunta al heading del title). El button de cerrar lleva aria-label «Cerrar» y el de volver dice adónde vuelve: «Volver a Configura tu escapada». Un button solo con icono necesita siempre nombre accesible.',
  keyboard: [
    { keys: 'Tab', action: 'Lleva el focus al siguiente elemento del drawer. Desde el último, vuelve al primero: el focus no sale del drawer.', story: 'Teclado' },
    { keys: 'Shift + Tab', action: 'Lleva el focus al elemento anterior del drawer. Desde el primero, va al último.', story: 'Teclado' },
    { keys: 'Esc', action: 'Cierra el drawer y devuelve el focus al button que lo abrió.', story: 'Teclado' },
    { keys: 'Enter / Space', action: 'Activa el button con focus (cerrar o volver).', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'role', element: 'dialog', value: 'dialog, implícito en <dialog>: no se escribe.' },
    { attribute: 'aria-modal', element: 'dialog', value: 'true. La APG y la ficha lo piden, y es verdad: showModal() vuelve inerte el resto de la página y el scrim la oculta a la vista.' },
    { attribute: 'aria-labelledby', element: 'dialog', value: 'El id del title visible (heading de nivel 2). Sin él, el dialog no tiene nombre.' },
    { attribute: 'aria-label', element: 'button de cerrar', value: '«Cerrar» (se puede cambiar con closeLabel).' },
    { attribute: 'aria-label', element: 'button de volver', value: 'Dice adónde vuelve: «Volver a Configura tu escapada» (prop backLabel).' },
    { attribute: 'tabindex', element: 'title y Step title', value: '-1: no entran en el orden de Tab, pero reciben el focus (el title, al abrir; el Step title, al cambiar de paso).' },
  ],
  focus: [
    'Al abrir, el focus entra en el drawer y va al title (un heading con tabindex="-1" al principio): se anuncia el nombre del drawer y no se queda fuera de la vista el principio del contenido. Con Tab llega después al primer control, el button de cerrar.',
    'Al cambiar de paso, el focus pasa al Step title para que el lector de pantalla anuncie el paso nuevo.',
    'Mientras está abierto, el focus queda atrapado: Tab y Shift + Tab recorren solo el drawer.',
    'Al cerrar (con Esc, con el button de cerrar o pulsando el scrim), el focus vuelve al button que lo abrió.',
    'El focus se ve con el anillo estándar (2 px de border/focus separados 2 px) solo al llegar con teclado (:focus-visible).',
  ],
  wcag: [
    { criterion: '1.3.1 Info and Relationships (A)', how: 'El dialog tiene nombre (aria-labelledby) y los títulos son headings: title de nivel 2 y Step title de nivel 3.' },
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'Title, Step title y texto del contenido son text/primary sobre bg/surface (ver States).' },
    { criterion: '1.4.10 Reflow (AA)', how: 'El ancho es un máximo: en pantallas estrechas el panel ocupa todo el ancho y el contenido hace scroll dentro.' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'Los iconos de cerrar y volver (text/secondary) y el anillo de focus superan 3:1 con bg/surface.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Todo se hace con teclado: cerrar con Esc o con Enter / Space en el button de cerrar, volver con el button de volver.' },
    { criterion: '2.1.2 No Keyboard Trap (A)', how: 'El focus queda dentro a propósito mientras está abierto, y siempre hay salida: Esc y el button de cerrar.' },
    { criterion: '2.4.3 Focus Order (A)', how: 'El focus entra al abrir y vuelve al button que lo abrió al cerrar.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo border/focus de 2 px en los buttons.' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'Cerrar y volver miden 44 × 44 px (size/target-min).' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: 'role dialog con nombre; los buttons de icono con aria-label.' },
  ],
  apgWarnings: [
    'Marca un dialog como modal solo si el código impide interactuar con el resto de la página y el estilo la oculta a la vista: si no, hay personas que dejan de percibir contenido que sí se puede usar. Aquí showModal() lo hace inerte y el scrim lo oscurece.',
    'Si el contenido es largo, no enfoques el primer control si deja fuera de la vista el principio: enfoca un elemento estático del principio (el title) con tabindex="-1". No hagas focusable el propio elemento con role dialog.',
    'La APG recomienda que la secuencia de Tab de todo dialog incluya un button visible que lo cierre: por eso Show close es true por defecto y no conviene quitarlo.',
  ],
  figmaDifferences: [
    'El ancho del drawer no es una propiedad de la ficha de Figma (el maestro mide 424 px). Se añaden tres tamaños con tokens nuevos: Small, 424 px (size/drawer/sm); Medium, 880 px (size/drawer/md); Large, 1280 px (size/drawer/lg). Falta crear la propiedad Size y las tres variables en Figma.',
    'El button de cerrar y el de volver solo tienen el estado Enabled en Figma. En código llevan además el anillo de focus estándar; no hay Hover ni Pressed porque Figma no los define.',
    'La ficha dice que al abrir el focus va «al title o al primer control». Se elige el title, que es lo que pide la nota de la APG sobre el focus inicial y lo que hace showModal() con el primer elemento enfocable.',
  ],
  manualChecks: [
    'VoiceOver y NVDA: al abrir anuncian «Disponibilidad, dialog» y el focus está dentro; al cambiar de paso anuncian el Step title; con la página de detrás no se puede navegar.',
    'Al cerrar con Esc, con el button de cerrar y pulsando el scrim, el focus vuelve al button que abrió el drawer.',
    'Zoom al 200 % y al 400 % (reflow): el panel ocupa todo el ancho, el title no se corta y el contenido se desplaza dentro del drawer.',
    'Windows en alto contraste (forced-colors): se ve el borde del panel y los iconos de cerrar y volver.',
    'Móvil táctil: los buttons de cerrar y volver miden 44 × 44 px y el scroll de la página de detrás está bloqueado.',
    'Con prefers-reduced-motion activado no hay animaciones.',
  ],
}
