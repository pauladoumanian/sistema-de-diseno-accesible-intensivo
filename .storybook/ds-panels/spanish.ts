// Pasa al español las frases del lector virtual de Guidepup, que las dice en inglés.
// Una frase es «rol, nombre, estado, …»: solo se traducen el rol (primera parte) y las partes
// que son un estado o una propiedad conocidos. El nombre y los textos de la story se dejan tal cual.

const roles: Record<string, string> = {
  alert: 'alerta',
  alertdialog: 'cuadro de diálogo de alerta',
  application: 'aplicación',
  article: 'artículo',
  banner: 'cabecera',
  blockquote: 'cita',
  button: 'botón',
  caption: 'leyenda',
  cell: 'celda',
  checkbox: 'casilla de verificación',
  code: 'código',
  columnheader: 'encabezado de columna',
  combobox: 'cuadro combinado',
  complementary: 'complementario',
  contentinfo: 'pie de página',
  definition: 'definición',
  dialog: 'diálogo',
  directory: 'directorio',
  document: 'documento',
  emphasis: 'énfasis',
  feed: 'flujo de contenido',
  figure: 'figura',
  form: 'formulario',
  generic: 'genérico',
  grid: 'cuadrícula',
  gridcell: 'celda de cuadrícula',
  group: 'grupo',
  heading: 'encabezado',
  img: 'imagen',
  image: 'imagen',
  link: 'enlace',
  list: 'lista',
  listbox: 'lista de selección',
  listitem: 'elemento de lista',
  log: 'registro',
  main: 'principal',
  mark: 'marca',
  marquee: 'marquesina',
  math: 'matemáticas',
  menu: 'menú',
  menubar: 'barra de menús',
  menuitem: 'elemento de menú',
  menuitemcheckbox: 'elemento de menú con casilla',
  menuitemradio: 'elemento de menú con opción',
  meter: 'medidor',
  navigation: 'navegación',
  none: 'ninguno',
  note: 'nota',
  option: 'opción',
  paragraph: 'párrafo',
  presentation: 'presentación',
  progressbar: 'barra de progreso',
  radio: 'botón de opción',
  radiogroup: 'grupo de opciones',
  region: 'región',
  row: 'fila',
  rowgroup: 'grupo de filas',
  rowheader: 'encabezado de fila',
  scrollbar: 'barra de desplazamiento',
  search: 'búsqueda',
  searchbox: 'cuadro de búsqueda',
  separator: 'separador',
  slider: 'control deslizante',
  spinbutton: 'campo numérico',
  status: 'estado',
  strong: 'negrita',
  subscript: 'subíndice',
  superscript: 'superíndice',
  switch: 'interruptor',
  tab: 'pestaña',
  table: 'tabla',
  tablist: 'lista de pestañas',
  tabpanel: 'panel de pestaña',
  term: 'término',
  textbox: 'campo de texto',
  time: 'hora',
  timer: 'temporizador',
  toolbar: 'barra de herramientas',
  tooltip: 'descripción emergente',
  tree: 'árbol',
  treegrid: 'cuadrícula de árbol',
  treeitem: 'elemento de árbol',
}

const states: Record<string, string> = {
  checked: 'marcado',
  'not checked': 'sin marcar',
  'partially checked': 'parcialmente marcado',
  pressed: 'pulsado',
  'not pressed': 'sin pulsar',
  'partially pressed': 'parcialmente pulsado',
  selected: 'seleccionado',
  'not selected': 'sin seleccionar',
  expanded: 'expandido',
  'not expanded': 'contraído',
  collapsed: 'contraído',
  disabled: 'desactivado',
  'not disabled': 'activado',
  required: 'obligatorio',
  'not required': 'no obligatorio',
  invalid: 'no válido',
  'not invalid': 'válido',
  'read only': 'solo lectura',
  'not read only': 'editable',
  readonly: 'solo lectura',
  modal: 'modal',
  'not modal': 'no modal',
  busy: 'ocupado',
  'not busy': 'no ocupado',
  current: 'actual',
  'not current': 'no actual',
  'current page': 'página actual',
  'current step': 'paso actual',
  'current location': 'ubicación actual',
  'current date': 'fecha actual',
  'current time': 'hora actual',
  'current item': 'elemento actual',
  multiselectable: 'multiselección',
  'has popup': 'con menú emergente',
  'has popup menu': 'con menú emergente',
  'has popup dialog': 'con diálogo emergente',
  'has popup listbox': 'con lista emergente',
  'has popup tree': 'con árbol emergente',
  'has popup grid': 'con cuadrícula emergente',
  horizontal: 'horizontal',
  vertical: 'vertical',
  'orientated horizontally': 'horizontal',
  'orientated vertically': 'vertical',
  clickable: 'se puede activar',
}

// Frases con un número u otro dato variable.
const patterns: [RegExp, (...m: string[]) => string][] = [
  [/^level (\d+)$/, (_, n) => `nivel ${n}`],
  [/^(\d+) of (\d+)$/, (_, a, b) => `${a} de ${b}`],
  [/^(\d+) items?$/, (_, n) => (n === '1' ? '1 elemento' : `${n} elementos`)],
  [/^(\d+) columns?$/, (_, n) => (n === '1' ? '1 columna' : `${n} columnas`)],
  [/^(\d+) rows?$/, (_, n) => (n === '1' ? '1 fila' : `${n} filas`)],
  [/^current value (.+)$/, (_, v) => `valor actual ${v}`],
  [/^minimum value (.+)$/, (_, v) => `valor mínimo ${v}`],
  [/^maximum value (.+)$/, (_, v) => `valor máximo ${v}`],
  [/^(\d+) previous alternate reading orders?$/, (_, n) => `${n} orden de lectura alternativo previo`],
]

const translatePart = (part: string): string => {
  if (part in states) return states[part]
  for (const [re, fn] of patterns) {
    const m = part.match(re)
    if (m) return fn(...m)
  }
  return part
}

/** «button, Abrir drawer, expanded» → «button, Abrir drawer, expandido». */
export const toSpanish = (phrase: string): string => {
  if (phrase === 'end of document') return 'fin del documento'
  const end = phrase.match(/^end of (.+)$/)
  if (end) return `fin de ${roles[end[1]] ?? end[1]}`
  const [role, ...rest] = phrase.split(', ')
  // El rol solo se traduce si es uno conocido: si no, la frase es un texto de la story.
  if (!(role in roles) || role === roles[role]) return [role, ...rest.map(translatePart)].join(', ')
  return [roles[role], ...rest.map(translatePart)].join(', ')
}
