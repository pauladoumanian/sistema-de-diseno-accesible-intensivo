// Datos de la tabla del panel «Tokens»: qué tokens usa el CSS de un componente y dónde sale cada uno
// (parte, variante, estado y propiedad). Solo cuenta la variante que se está viendo. Todo se lee del CSS; la story solo aporta los nombres de Figma.
import { collections, cssVar, resolveValue } from '../../src/foundations/components/tokens'

/** `parameters.tokens` de las stories: cómo se llama en Figma cada selector del CSS. */
export type TokensParameter = {
  /** Clase raíz del componente: '.btn'. Solo cuentan las reglas con esa clase. */
  scope?: string
  /** Partes de la anatomía y su selector. Gana la primera que coincide: la raíz va la última. */
  parts?: Record<string, string>
  /** Nombre de la parte del texto, si su estilo va en la raíz (el Label del Button). */
  textPart?: string
  /** Propiedades de Figma con sus valores y su selector. El valor por defecto, sin clase, lleva ''. */
  variants?: Record<string, Record<string, string>>
  /** Propiedades de `variants` que no dependen de lo que se ve: salen siempre todos sus valores. */
  always?: string[]
  /** Estados propios del componente, además de los que salen de las pseudoclases. */
  states?: Record<string, string>
  /** Selectores que no son del componente (p. ej. los que solo usa la documentación). */
  ignore?: string[]
}

/** Un sitio en el que sale un token. Sin variantes o sin estados: sale en todos. */
export type TokenPlace = { part: string; variants: string[]; states: string[]; uses: string[] }
export type TokenRow = { name: string; value: string; places: TokenPlace[] }
export type TokenSection = { title: string; rows: TokenRow[] }
/** `shown`: la variante que se está viendo, p. ej. ['Variant: Primary', 'Size: Large']. */
export type TokensData = { shown: string[]; sections: TokenSection[] }

type Rule = { part: string; root: boolean; variants: Record<string, string>; states: string[]; declarations: [property: string, value: string][] }

const STATES: [string, RegExp][] = [
  ['Hover', /:hover/],
  ['Pressed', /:active/],
  ['Focus', /:focus/],
  ['Disabled', /:disabled|\[aria-disabled/],
]
const STATE_ORDER = STATES.map(([name]) => name)

const SECTIONS: [string, RegExp][] = [
  ['Color', /^--color-/],
  ['Tipografía', /^--(typography|font)-/],
  ['Espaciado', /^--space-/],
  ['Tamaños', /^--size-/],
  ['Radios y bordes', /^--(radius|border-width)-/],
  ['Movimiento', /^--motion-/],
]

const USES: Record<string, string> = {
  color: 'texto',
  background: 'fondo',
  'border-color': 'color del borde',
  'border-width': 'grosor del borde',
  'border-radius': 'esquinas',
  'outline-color': 'color del anillo',
  'outline-width': 'grosor del anillo',
  'outline-offset': 'separación del anillo',
  gap: 'separación entre elementos',
  padding: 'padding',
  'padding-block': 'padding vertical',
  'padding-inline': 'padding horizontal',
  'padding-block-start': 'padding superior',
  'padding-block-end': 'padding inferior',
  'padding-inline-start': 'padding izquierdo',
  'padding-inline-end': 'padding derecho',
  'border-block-end-color': 'color del borde inferior',
  'border-block-end-width': 'grosor del borde inferior',
  margin: 'margen',
  'margin-block-start': 'margen superior',
  'inline-size': 'ancho',
  'block-size': 'alto',
  'min-inline-size': 'ancho mínimo',
  'min-block-size': 'alto mínimo',
  inset: 'posición',
  'inset-block': 'posición vertical',
  'inset-inline': 'posición horizontal',
  'inset-inline-start': 'posición horizontal',
  'inset-inline-end': 'posición horizontal',
  animation: 'animación',
  'animation-duration': 'duración de la animación',
}

const usageOf = (property: string, variable: string) => {
  if (variable.startsWith('--typography-')) return 'estilo de texto'
  if (property === 'color' && variable.startsWith('--color-icon-')) return 'icono'
  return USES[property] ?? property
}

// El valor sale de tokens.json: en el CSS publicado está abreviado (#222, .3s).
const figma = new Map<string, { name: string; value: string; order: number }>()
for (const c of collections) for (const g of c.groups) for (const t of g.tokens) figma.set(cssVar(t.name), { name: t.name, value: resolveValue(t), order: figma.size })

/** Propiedades concretas que fija una declaración: `border` fija el grosor y el color del borde. */
const longhands = (property: string): string[] => {
  if (property === 'border' || property === 'outline') return [`${property}-width`, `${property}-color`]
  if (property === 'padding' || property === 'margin') return [`${property}-block`, `${property}-inline`]
  if (property === 'background-color') return ['background']
  return [property]
}

/** La propiedad que recibe un token: en `border`, el token de grosor va al grosor y el de color, al color. */
const propertyFor = (property: string, variable: string) => {
  if (property === 'border' || property === 'outline') return `${property}-${variable.startsWith('--color-') ? 'color' : 'width'}`
  if (property.startsWith('border-block-') || property.startsWith('border-inline-')) return `${property}-${variable.startsWith('--color-') ? 'color' : 'width'}`
  return property === 'background-color' ? 'background' : property
}

/** `padding: a b` son dos medidas distintas: la vertical y la horizontal. */
const SIDES: Record<string, string[][]> = {
  padding: [['padding'], ['padding-block', 'padding-inline'], ['padding-block-start', 'padding-inline', 'padding-block-end']],
  'padding-inline': [['padding-inline'], ['padding-inline-start', 'padding-inline-end']],
  'padding-block': [['padding-block'], ['padding-block-start', 'padding-block-end']],
}
const splitSides = ([property, value]: [string, string]): [string, string][] => {
  const values = value.match(/(?:[^\s(]|\((?:[^()]|\([^()]*\))*\))+/g) ?? []
  const sides = SIDES[property]?.[values.length - 1]
  return sides ? sides.map((side, i) => [side, values[i]]) : [[property, value]]
}

/** `.btn--medium` coincide con `.btn--medium:hover`, pero no con `.btn--medium-wide`. */
const has = (selector: string, piece: string) =>
  new RegExp(`${piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`).test(selector)

// Los bloques para modos del usuario que no están activos (alto contraste, etc.) no cuentan:
// si no, el Primary parecería tener un borde que solo existe en forced-colors.
const rulesOf = (rules: CSSRuleList): CSSStyleRule[] =>
  Array.from(rules).flatMap((rule) => {
    if ('selectorText' in rule) return [rule as CSSStyleRule]
    if ('cssRules' in rule) {
      if (rule instanceof CSSMediaRule && !window.matchMedia(rule.conditionText).matches) return []
      return rulesOf((rule as CSSGroupingRule).cssRules)
    }
    return []
  })

const styleRules = (): CSSStyleRule[] =>
  Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return rulesOf(sheet.cssRules)
    } catch {
      return [] // Hoja de otro origen: no se puede leer.
    }
  })

const isInStory = (selector: string, nodes: Element[]) => {
  const plain = selector.replace(/::?[\w-]+(\([^)]*\))?/g, '')
  if (!plain) return false
  try {
    return nodes.some((n) => n.matches(plain))
  } catch {
    return false
  }
}

const readRules = (root: HTMLElement, config: TokensParameter): Rule[] => {
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))]
  const parts = Object.entries(config.parts ?? {})
  const out: Rule[] = []
  for (const rule of styleRules()) {
    const declarations = Array.from(rule.style.cssText.matchAll(/([\w-]+):\s*([^;]+);/g), ([, p, v]) => [p, v] as [string, string])
    // `:not(:disabled)` no es el estado Disabled, y sus comas no separan selectores.
    for (const raw of rule.selectorText.replace(/:not\([^)]*\)/g, '').split(',')) {
      const selector = raw.trim()
      // `.pseudo-hover` son copias que añade el addon pseudo-states.
      if (!selector || selector.includes(':root') || selector.includes('.pseudo-')) continue
      if (config.ignore?.some((i) => has(selector, i))) continue
      if (config.scope ? !selector.includes(config.scope) : !isInStory(selector, nodes)) continue

      const target = selector.replace(/:has\([^)]*\)/g, '').split(/[\s>+~]+/).pop() ?? ''
      // `.btn--primary` es la misma parte que `.btn`.
      const block = target.replace(/(\.[\w-]+?)--[\w-]+/g, '$1')
      const part = parts.find(([, s]) => has(block, s))?.[0] ?? target.replace(/(?<!:):[\w-]+/g, '')
      const variants: Rule['variants'] = {}
      for (const [prop, values] of Object.entries(config.variants ?? {}))
        for (const [value, s] of Object.entries(values)) if (s && has(selector, s)) variants[prop] = value
      const states = [
        ...STATES.filter(([, test]) => test.test(selector)).map(([name]) => name),
        ...Object.entries(config.states ?? {}).filter(([, s]) => has(selector, s)).map(([name]) => name),
      ]
      out.push({ part, root: !!config.scope && has(block, config.scope) && !block.includes('::'), variants, states, declarations })
    }
  }
  return out
}

const sets = (rule: Rule, wanted: string[]) => {
  const set = new Set(rule.declarations.flatMap(([p]) => longhands(p)))
  return wanted.every((p) => set.has(p))
}
const within = (a: Rule['variants'], b: Rule['variants']) => Object.entries(a).every(([k, v]) => b[k] === v)

/** Los valores de cada propiedad que se ven en la story. Sin el componente en el lienzo, todos. */
const visibleVariants = (root: HTMLElement, config: TokensParameter): Record<string, string[]> => {
  const instances = config.scope ? Array.from(root.querySelectorAll(config.scope)) : []
  return Object.fromEntries(
    Object.entries(config.variants ?? {}).map(([prop, values]) => {
      if (!instances.length || config.always?.includes(prop)) return [prop, Object.keys(values)]
      const seen = new Set(
        instances.flatMap((el) => {
          const found = Object.keys(values).filter((v) => values[v] && (el.matches(values[v]) || el.querySelector(values[v])))
          return found.length ? found : Object.keys(values).filter((v) => !values[v])
        }),
      )
      return [prop, Object.keys(values).filter((v) => seen.has(v))]
    }),
  )
}

/** Dónde vale una declaración, sin las variantes y los estados en los que otra regla la cambia. */
const whereApplies = (rule: Rule, property: string, rules: Rule[], config: TokensParameter) => {
  const wanted = longhands(property)
  const others = rules.filter((r) => r !== rule && r.part === rule.part && sets(r, wanted))

  const variants = Object.entries(config.variants ?? {}).flatMap(([prop, values]) => {
    if (rule.variants[prop]) return [`${prop}: ${rule.variants[prop]}`]
    const changed = new Set(
      others
        .filter((r) => r.variants[prop] && same(r.states, rule.states))
        .filter((r) => within(Object.fromEntries(Object.entries(r.variants).filter(([k]) => k !== prop)), rule.variants))
        .map((r) => r.variants[prop]),
    )
    return changed.size ? [Object.keys(values).filter((v) => !changed.has(v)).map((v) => `${prop}: ${v}`)].flat() : []
  })

  if (rule.states.length) return { variants, states: rule.states }
  const changed = new Set(others.filter((r) => r.states.length === 1 && within(r.variants, rule.variants)).map((r) => r.states[0]))
  const except = [...STATES.map(([name]) => name), ...Object.keys(config.states ?? {})].filter((s) => changed.has(s))
  return { variants, states: except.length ? [`Todos menos ${except.join(', ')}`] : [] }
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])]
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))

/** Junta los sitios que solo se diferencian en una cosa: Hover y Pressed del mismo fondo, en una fila. */
const merge = (places: TokenPlace[]): TokenPlace[] => {
  let list = places
  for (const key of ['uses', 'states', 'variants'] as const) {
    const rest = (['uses', 'states', 'variants'] as const).filter((k) => k !== key)
    const out: TokenPlace[] = []
    for (const place of list) {
      const twin = out.find((o) => o.part === place.part && rest.every((k) => same(o[k], place[k])))
      if (!twin) out.push({ ...place })
      // Sin variantes o sin estados quiere decir «todos»: incluye a los demás.
      else twin[key] = key !== 'uses' && (!twin[key].length || !place[key].length) ? [] : union(twin[key], place[key])
    }
    list = out
  }
  return list
}

const TYPOGRAPHY = /^--typography-.+-(font-family|font-weight|font-size|line-height|letter-spacing)$/

export const collectTokens = (root: HTMLElement, config: TokensParameter = {}): TokensData => {
  const visible = visibleVariants(root, config)
  const isVisible = (label: string) => Object.entries(visible).some(([prop, values]) => values.some((v) => label === `${prop}: ${v}`))
  const rules = readRules(root, config)
  const computed = getComputedStyle(root)
  const valueOf = (variable: string) => computed.getPropertyValue(variable).trim()
  const rows = new Map<string, TokenRow & { section: string; order: number }>()

  for (const rule of rules)
    for (const [declared, value] of rule.declarations.flatMap(splitSides))
      for (const [, variable] of value.matchAll(/var\((--[\w-]+)/g)) {
        const property = propertyFor(declared, variable)
        const where = whereApplies(rule, property, rules, config)
        const variants = where.variants.filter(isVisible)
        // Si depende de una propiedad y ninguno de sus valores se ve, este sitio no sale.
        const props = (list: string[]) => new Set(list.map((v) => v.split(': ')[0]))
        if (props(variants).size < props(where.variants).size) continue
        const section = SECTIONS.find(([, test]) => test.test(variable))?.[0]
        if (!section) continue
        const token = figma.get(variable)
        // Un estilo de texto son cinco tokens: van en una fila, con el nombre del estilo de Figma.
        const style = TYPOGRAPHY.exec(variable)?.[1]
        const key = style ? variable.slice(0, -style.length - 1) : variable
        if (!rows.has(key)) {
          const of = (name: string) => valueOf(`${key}-${name}`)
          rows.set(key, {
            section,
            order: token?.order ?? Infinity,
            name: style ? (token?.name.slice(0, -style.length - 1) ?? key) : (token?.name ?? variable),
            value: style
              ? `${of('font-family').split(',')[0].replace(/['"]/g, '')} · ${of('font-weight')} · ${of('font-size')} / ${of('line-height')}`
              : (token?.value ?? valueOf(variable)),
            places: [],
          })
        }
        const isText = !!style || property === 'color'
        rows.get(key)?.places.push({
          part: isText && rule.root && config.textPart ? config.textPart : rule.part,
          variants,
          states: where.states,
          uses: [usageOf(property, variable)],
        })
      }

  /** «Size: Medium» y «Size: Small» se leen como «Size: Medium, Small». */
  const byProperty = (list: string[]) =>
    Object.keys(config.variants ?? {}).flatMap((prop) => {
      const values = list.filter((v) => v.startsWith(`${prop}: `)).map((v) => v.slice(prop.length + 2))
      return values.length ? [`${prop}: ${values.join(', ')}`] : []
    })
  const variantOrder = Object.entries(config.variants ?? {}).flatMap(([p, values]) => Object.keys(values).map((v) => `${p}: ${v}`))
  const sorted = (list: string[], order: string[]) =>
    [...list].sort((a, b) => (order.indexOf(a) + 1 || order.length + 1) - (order.indexOf(b) + 1 || order.length + 1))
  const shown = byProperty(Object.entries(visible).filter(([prop]) => !config.always?.includes(prop)).flatMap(([prop, values]) => values.map((v) => `${prop}: ${v}`)))
  const sections = SECTIONS.map(([title]) => ({
    title,
    rows: [...rows.values()]
      .filter((r) => r.section === title)
      .sort((a, b) => a.order - b.order)
      .map(({ name, value, places }) => ({
        name,
        value,
        places: merge(places).map((p) => ({ ...p, variants: byProperty(sorted(p.variants, variantOrder)), states: sorted(p.states, STATE_ORDER) })),
      })),
  })).filter((s) => s.rows.length)
  return { shown, sections }
}
