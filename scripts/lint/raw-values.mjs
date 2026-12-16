// Qué cuenta como «valor escrito a mano» (ver AGENTS.md: solo se usan tokens).
// Lo comparten la regla de Stylelint (CSS) y la de oxlint (style={{}} en TSX).

/** Unidades de medida: cualquier número con ellas es una medida a mano. */
export const LENGTH_UNITS = [
  'px', 'rem', 'em', 'pt', 'pc', 'cm', 'mm', 'q', 'in',
  'ch', 'ex', 'cap', 'ic', 'lh', 'rlh',
  'vw', 'vh', 'vi', 'vb', 'vmin', 'vmax',
  'svw', 'svh', 'lvw', 'lvh', 'dvw', 'dvh',
  'cqw', 'cqh', 'cqi', 'cqb', 'cqmin', 'cqmax',
]

const LENGTH_RE = new RegExp(
  String.raw`(?<![\w-])[-+]?(?:\d+\.?\d*|\.\d+)(?:${LENGTH_UNITS.join('|')})(?![\w-])`,
  'i',
)
const HEX_RE = /(?<![\w-])#[0-9a-f]{3,8}(?![\w-])/i
const COLOR_FN_RE = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i
const NUMBER_RE = /(?<![\w-])[-+]?(?:\d+\.?\d*|\.\d+)(?![\w-])/

/** Colores con nombre de CSS (se permiten transparent y currentColor). */
export const NAMED_COLORS = new Set(`aliceblue antiquewhite aqua aquamarine azure beige bisque black
blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue
cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki
darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue
darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow
grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon
lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink
lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime
limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen
mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose
moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen
paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red
rosybrown royalblue saddlebrown salmon seagreen seashell sienna silver skyblue slateblue slategray
slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke
yellow yellowgreen`.split(/\s+/))

/**
 * Propiedades de espaciado, tamaño de borde y radio: en ellas tampoco vale un
 * número sin unidad (ni siquiera 0: se usa var(--space-0)).
 */
export const SPACING_PROPERTY_RE =
  /^(?:margin|padding|gap|row-gap|column-gap|grid-gap|inset|top|right|bottom|left|border-radius|border(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?-width|border-(?:start|end)-(?:start|end)-radius|border-(?:top|bottom)-(?:left|right)-radius|outline-width|outline-offset|scroll-margin|scroll-padding|letter-spacing|font-size)(?:-|$)/i

/** Pasa una propiedad de camelCase (React) a kebab-case (CSS). */
export function toKebab(prop) {
  return prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
}

/** Quita los nombres de custom properties (--space-4) para no confundirlos con números. */
function stripCustomPropertyNames(value) {
  return value.replace(/--[\w-]+/g, '')
}

/**
 * Devuelve el problema que tiene un valor, o null si es correcto.
 * `property` es el nombre CSS en kebab-case.
 */
export function findRawValue(property, value) {
  const v = stripCustomPropertyNames(String(value))
  if (HEX_RE.test(v)) return 'color hexadecimal'
  if (COLOR_FN_RE.test(v)) return 'color escrito con una función (rgb, hsl…)'
  const named = v.toLowerCase().match(/[a-z]+/g)?.find((w) => NAMED_COLORS.has(w))
  if (named) return `color con nombre («${named}»)`
  const length = v.match(LENGTH_RE)
  if (length) return `medida a mano («${length[0]}»)`
  if (SPACING_PROPERTY_RE.test(property) && NUMBER_RE.test(v)) {
    return `número a mano en ${property}`
  }
  return null
}

export const HINT =
  'Usa un token de src/tokens/tokens.css (var(--color-…), var(--space-…), var(--radius-…)…). ' +
  'Si no existe el token, no lo inventes: pregunta, porque Figma es la fuente de verdad.'
