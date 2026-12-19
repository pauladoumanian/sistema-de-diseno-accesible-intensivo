// Lectura de src/tokens/tokens.json para la documentación.
// La página de Fundamentos se construye a partir de estos datos, así que
// siempre muestra lo mismo que genera tokens.css.
import data from '../../tokens/tokens.json'

export type Token = {
  name: string
  value: string
  usage?: string
  note?: string
}

export type TokenGroup = {
  name: string
  title: string
  description?: string
  /** Texto de ejemplo, en los estilos de tipografía. */
  sample?: string
  tokens: Token[]
}

export type Collection = {
  id: string
  title: string
  description: string
  status?: string
  prefix: string
  type: 'color' | 'dimension' | 'typography'
  groups: TokenGroup[]
}

export const collections = data.collections as Collection[]

export const getCollection = (id: string): Collection => {
  const collection = collections.find((c) => c.id === id)
  if (!collection) throw new Error(`No existe la colección ${id}`)
  return collection
}

const prefixOf = new Map<string, string>()
const tokenByName = new Map<string, Token>()
for (const c of collections)
  for (const g of c.groups)
    for (const t of g.tokens) {
      prefixOf.set(t.name, c.prefix)
      tokenByName.set(t.name, t)
    }

/** Nombre de Figma -> variable CSS. "text/primary" -> "--color-text-primary" */
export const cssVar = (name: string): string =>
  `--${[prefixOf.get(name), ...name.split('/')].filter(Boolean).join('-')}`

const REF = /^\{(.+)\}$/

/** Primitivo al que apunta un token semántico ("neutral/900"), si apunta a uno. */
export const referenceOf = (token: Token): string | undefined =>
  token.value.match(REF)?.[1]

/** Valor final de un token, siguiendo sus referencias. */
export const resolveValue = (token: Token): string => {
  const ref = referenceOf(token)
  if (!ref) return token.value
  const target = tokenByName.get(ref)
  if (!target) throw new Error(`Referencia desconocida: ${ref}`)
  return resolveValue(target)
}

export const findToken = (name: string): Token => {
  const token = tokenByName.get(name)
  if (!token) throw new Error(`No existe el token ${name}`)
  return token
}

// --- Contraste (WCAG 2.2) ---

type Rgba = [number, number, number, number]

const parseHex = (hex: string): Rgba => {
  const h = hex.replace('#', '')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
}

const luminance = ([r, g, b]: Rgba) => {
  const channel = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** Ratio de contraste entre un color de primer plano y un fondo opaco. */
export const contrastRatio = (fgHex: string, bgHex: string): number => {
  const bg = parseHex(bgHex)
  const [r, g, b, a] = parseHex(fgHex)
  // Los colores con transparencia se mezclan con el fondo.
  const fg: Rgba = [
    r * a + bg[0] * (1 - a),
    g * a + bg[1] * (1 - a),
    b * a + bg[2] * (1 - a),
    1,
  ]
  const [l1, l2] = [luminance(fg), luminance(bg)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export type ContrastLevel = 'AAA' | 'AA' | 'AA grande' | 'No cumple'

/** Nivel WCAG para texto: AA pide 4.5:1 (3:1 en texto grande), AAA pide 7:1. */
export const textLevel = (ratio: number): ContrastLevel =>
  ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA grande' : 'No cumple'

/** Nivel WCAG para elementos que no son texto (iconos, bordes de controles, gráficos): 3:1. */
export const nonTextLevel = (ratio: number): 'AA' | 'No cumple' =>
  ratio >= 3 ? 'AA' : 'No cumple'

export type ContrastCheck = {
  against: string
  ratio: number
  kind: 'text' | 'non-text'
}

/**
 * Con qué fondos se comprueba el contraste de cada token semántico.
 * Los textos e iconos, sobre las superficies; los pares de un mismo componente
 * (badge, avatar, valoración, botón, puntuación), entre sí.
 */
export const contrastChecksFor = (token: Token): ContrastCheck[] => {
  const [group, ...rest] = token.name.split('/')
  const last = rest[rest.length - 1]
  const parent = token.name.slice(0, token.name.lastIndexOf('/'))
  const check = (against: string, kind: ContrastCheck['kind']): ContrastCheck => ({
    against,
    kind,
    ratio: contrastRatio(resolveValue(token), resolveValue(findToken(against))),
  })

  if (group === 'text') {
    if (last === 'inverse') return [check('bg/inverse', 'text'), check('bg/brand', 'text')]
    return [check('bg/surface', 'text'), check('bg/page', 'text')]
  }
  if (group === 'icon') return [check('bg/surface', 'non-text'), check('bg/page', 'non-text')]
  if (group === 'border') return [check('bg/surface', 'non-text')]
  if (group === 'feedback' && last === 'content')
    return [check(`${parent}/bg`, 'text'), check('bg/surface', 'text')]
  if (group === 'feedback' && last === 'border') return [check('bg/surface', 'non-text')]
  if (group === 'action' && last === 'text')
    return ['bg', 'bg-hover', 'bg-pressed'].map((bg) => check(`${parent}/${bg}`, 'text'))
  if (last === 'text') return [check(`${parent}/bg`, 'text')]
  if (group === 'score' && last === 'fill')
    return [check(`${parent}/track`, 'non-text'), check('bg/surface', 'non-text')]
  return []
}
