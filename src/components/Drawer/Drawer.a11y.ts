import type { A11yContract } from '../docs/contract'

/**
 * Contrato de accesibilidad del Drawer.
 * Fuente: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ (leída el 20/12/2026), su
 * ejemplo «Modal Dialog Example» y la ficha del Drawer en Figma (Accesibilidad y código).
 * Un panel que se superpone y deja la página inerte es un Dialog (Modal), salga por el lado que salga.
 * Su button de cerrar sigue el patrón Button.
 */
export const contract: A11yContract = {
  component: 'Drawer',
  pattern: { name: 'Dialog (Modal)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
  element: '<dialog aria-labelledby="…"> abierto con showModal()',
  accessibleName:
    'Es su title, que es un heading: «Disponibilidad». El <dialog> lo enlaza con aria-labelledby. El button de cerrar es un icon button sin texto visible: lleva el texto oculto «Cerrar» y su icono, aria-hidden. Si el title no basta, no uses aria-describedby: el contenido tiene estructura (listas, campos) y la APG recomienda omitirlo.',
  keyboard: [
    {
      keys: 'Tab',
      action: 'Mueve el focus al siguiente elemento del drawer. Desde el último vuelve al primero: el focus no sale de él.',
      story: 'Teclado',
    },
    {
      keys: 'Shift + Tab',
      action: 'Mueve el focus al elemento anterior. Desde el primero (o desde el title) va al último.',
      story: 'Teclado',
    },
    { keys: 'Esc', action: 'Cierra el drawer y devuelve el focus al button que lo abrió.', story: 'Teclado' },
    { keys: 'Enter / Space', action: 'Activa el button con focus: el de cerrar cierra el drawer.', story: 'Teclado' },
  ],
  aria: [
    { attribute: 'role', element: 'dialog', value: 'dialog, implícito en <dialog>: no se escribe. Con un div hay que escribir role="dialog".' },
    {
      attribute: 'aria-modal',
      element: 'dialog',
      value: 'true, implícito cuando se abre con showModal(): la página de detrás queda inerte. Con un div hay que escribirlo y programar el bloqueo.',
    },
    { attribute: 'aria-labelledby', element: 'dialog', value: 'El id del title (un heading). Obligatorio: es el nombre accesible.' },
    { attribute: 'tabindex', element: 'title', value: '-1: el title puede recibir el focus por código (al cambiar de paso), pero no entra en el orden de Tab. El <dialog> no es enfocable.' },
    { attribute: 'aria-hidden', element: 'icono de cerrar', value: 'true, y focusable="false": el icono es decorativo, el nombre lo da el texto oculto.' },
    { attribute: 'aria-describedby', element: 'dialog', value: 'No se usa: el contenido tiene estructura semántica (APG).' },
  ],
  focus: [
    'Al abrir, el focus pasa al button de cerrar, el primer elemento enfocable del drawer.',
    'Mientras está abierto, Tab y Shift + Tab recorren solo los elementos del drawer y vuelven al principio o al final. La página de detrás está inerte.',
    'Al cerrar (button de cerrar, Esc o scrim), el focus vuelve al button que lo abrió.',
    'El focus se ve con el anillo estándar (2 px de border/focus separados 2 px) solo al llegar con teclado (:focus-visible): en el button de cerrar y también en el title cuando recibe el focus por código.',
  ],
  wcag: [
    { criterion: '1.3.1 Info and Relationships (A)', how: 'El title es un heading y nombra el dialog con aria-labelledby.' },
    { criterion: '1.4.3 Contrast (Minimum) (AA)', how: 'El title (text/primary sobre bg/surface) y el texto secundario superan 4.5:1 (ver States).' },
    { criterion: '1.4.10 Reflow (AA)', how: 'En pantallas estrechas el drawer ocupa todo el ancho y el contenido hace scroll dentro; no hay scroll horizontal.' },
    { criterion: '1.4.11 Non-text Contrast (AA)', how: 'El icono de cerrar (icon/secondary) y el anillo de focus superan 3:1 con el fondo.' },
    { criterion: '2.1.1 Keyboard (A)', how: 'Se abre, se recorre y se cierra con teclado.' },
    { criterion: '2.1.2 No Keyboard Trap (A)', how: 'Tab no sale del drawer, pero Esc y el button de cerrar siempre lo cierran.' },
    { criterion: '2.3.3 Animation from Interactions (AAA)', how: 'Con prefers-reduced-motion: reduce, el desplazamiento se sustituye por un fundido corto.' },
    { criterion: '2.4.3 Focus Order (A)', how: 'El focus entra en el drawer, se queda dentro y vuelve al button que lo abrió.' },
    { criterion: '2.4.7 Focus Visible (AA)', how: 'Anillo de 2 px de border/focus con :focus-visible en todo lo que recibe el focus: el button de cerrar y el title.' },
    { criterion: '2.4.11 Focus Not Obscured (Minimum) (AA)', how: 'El focus siempre está dentro del drawer, que no tiene nada fijo encima.' },
    { criterion: '2.5.8 Target Size (Minimum) (AA)', how: 'El button de cerrar mide 44 × 44 px (size/target-min).' },
    { criterion: '4.1.2 Name, Role, Value (A)', how: '<dialog> nativo con nombre; el button de cerrar tiene nombre y rol.' },
  ],
  apgWarnings: [
    'No hagas enfocable el elemento con role dialog (sin tabindex en el <dialog>): el focus va a un elemento de dentro.',
    'aria-modal="true" solo es cierto si el código impide de verdad interactuar con lo de detrás y el estilo lo oculta. showModal() lo cumple; un div no lo hace solo.',
    'La APG recomienda que el dialog tenga un button visible que lo cierre: el button de cerrar está siempre, no es opcional.',
    'El focus inicial depende del contenido: la APG lo lleva por defecto al primer elemento enfocable, aquí el button de cerrar, y deja usar un elemento estático con tabindex="-1" cuando el contenido es largo o tiene estructura.',
  ],
  figmaDifferences: [
    'Figma tiene la propiedad Show close, pero el button de cerrar no es opcional: en código no existe esa prop y siempre se ve.',
    'Figma dice role="dialog" y aria-modal="true". En código no se escriben porque <dialog> abierto con showModal() ya los da; con un div sí hay que escribirlos.',
    'El focus inicial va al button de cerrar, el primer elemento enfocable, que es la opción por defecto de la APG. La ficha de Figma decía que iba al title y se ha actualizado.',
    'La duración y la curva de la animación no tenían variable en Figma. Se han creado en la colección «Movimiento» (motion/*) y se usan como tokens. Los anchos (424, 880 y 1280 px) son valores fijos, sin token.',
    'La ficha describe el scrim como bg/overlay y que el drawer se cierra también pulsando fuera; en código el clic en el scrim cierra, pero el button de cerrar sigue siendo la vía principal.',
  ],
  manualChecks: [
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Enter en «Abrir drawer»: se anuncian «Disponibilidad», que es un diálogo, y el button «Cerrar», que recibe el focus.',
    'Imprescindible · NVDA + Chrome, modo lectura, y VoiceOver + Safari (macOS) · Con el drawer abierto, leer con las flechas (VO + flechas en VoiceOver) hasta el final y hasta el principio: no se lee nada de la página de detrás. El lector virtual no puede comprobarlo.',
    'Imprescindible · NVDA + Chrome y VoiceOver + Safari (macOS) · Esc: el drawer se cierra y se anuncia «Abrir drawer», botón.',
    'Imprescindible · VoiceOver + Safari (iOS) y TalkBack + Chrome · Con el drawer abierto, deslizar por todo: solo se recorre su contenido; doble toque en «Cerrar» lo cierra y el cursor vuelve a «Abrir drawer».',
    'Recomendable · NVDA + Chrome y VoiceOver + Safari (macOS) · Leer el title: se anuncia como encabezado de nivel 2.',
    'Imprescindible · JAWS + Chrome, si hay licencia · Enter en «Abrir drawer»: se anuncian «Disponibilidad» y que es un diálogo, y no se lee lo de detrás.',
    'Con zoom al 200 % y al 400 % el drawer ocupa todo el ancho, el title no se corta y el contenido hace scroll dentro.',
    'En Windows con alto contraste (forced-colors) se ven el borde del drawer, el icono de cerrar y el anillo de focus.',
    'Con «Reducir movimiento» activado en el sistema, el drawer aparece con un fundido corto y sin desplazarse.',
    'En un móvil táctil, el drawer sube desde abajo, el contenido hace scroll sin que se mueva la página de detrás y el icono de cerrar se pulsa bien.',
    'Con Chrome, Safari y Firefox: el focus no se escapa a la barra de direcciones con Tab.',
  ],
}
