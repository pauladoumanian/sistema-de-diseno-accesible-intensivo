// Bloques para documentar los fundamentos en Storybook.
// Los estilos están en foundations.css y usan los tokens de la documentación (--doc-*).
import type { CSSProperties } from 'react'
import '../../components/docs/doc-tokens.css'
import './foundations.css'
import {
  contrastChecksFor,
  findToken,
  cssVar,
  getCollection,
  nonTextLevel,
  referenceOf,
  resolveValue,
  textLevel,
  type ContrastCheck,
  type Token,
} from './tokens'

const varRef = (name: string) => `var(${cssVar(name)})`

/** Valor que se enseña: hex en mayúsculas y, si tiene transparencia, su porcentaje. */
const displayValue = (hex: string) => {
  const h = hex.toUpperCase()
  if (h.length !== 9) return h
  const alpha = Math.round((parseInt(h.slice(7), 16) / 255) * 100)
  return `${h.slice(0, 7)} · ${alpha}%`
}

export type SwatchProps = {
  /** Nombre del token en Figma, p. ej. «neutral/900». */
  name: string
}

/** Muestra de color con su nombre de Figma, su valor y su variable CSS. */
export const Swatch = ({ name }: SwatchProps) => {
  const value = resolveValue({ name, value: `{${name}}` })
  return (
    <figure className="fd-swatch">
      <span className="fd-swatch__chip" style={{ '--fd-chip': varRef(name) } as CSSProperties} />
      <figcaption>
        <strong>{name.split('/').slice(1).join('/')}</strong>
        <span>{displayValue(value)}</span>
        <code>{cssVar(name)}</code>
      </figcaption>
    </figure>
  )
}

/** Todas las familias de la paleta base, en el mismo orden que en Figma. */
export const ColorPrimitives = () => (
  <div className="fd-stack">
    {getCollection('color-primitives').groups.map((group) => (
      <section key={group.name} aria-labelledby={`fd-family-${group.name}`}>
        <h4 id={`fd-family-${group.name}`} className="fd-group-title">
          {group.title}
        </h4>
        <div className="fd-swatches">
          {group.tokens.map((t) => (
            <Swatch key={t.name} name={t.name} />
          ))}
        </div>
      </section>
    ))}
  </div>
)

export type ContrastBadgeProps = {
  /** Ratio de contraste, p. ej. 4.6 */
  ratio: number
  /** Texto (4.5:1, 3:1 si es grande) o elemento gráfico (3:1). */
  kind: ContrastCheck['kind']
  /** Fondo contra el que se mide. */
  against?: string
}

/** Ratio de contraste con su nivel WCAG. */
export const ContrastBadge = ({ ratio, kind, against }: ContrastBadgeProps) => {
  const level = kind === 'text' ? textLevel(ratio) : nonTextLevel(ratio)
  const status = level === 'No cumple' ? 'fail' : level === 'AA grande' ? 'warn' : 'pass'
  return (
    <span className={`fd-contrast fd-contrast--${status}`}>
      {ratio.toFixed(2)}:1 · {level}
      {against && <span className="fd-contrast__against"> sobre {against}</span>}
    </span>
  )
}

const TokenRow = ({ token }: { token: Token }) => {
  const ref = referenceOf(token)
  const checks = contrastChecksFor(token)
  return (
    <tr>
      <td>
        <span className="fd-row-chip" style={{ '--fd-chip': varRef(token.name) } as CSSProperties} />
      </td>
      <th scope="row">
        <span className="fd-cell-stack">
          <strong>{token.name}</strong>
          <code>{cssVar(token.name)}</code>
        </span>
      </th>
      <td>
        {ref && <>→ {ref} · </>}
        {displayValue(resolveValue(token))}
        {token.note && <span className="fd-note"> · {token.note}</span>}
      </td>
      <td>{token.usage}</td>
      <td>
        {checks.length > 0 ? (
          <ul className="fd-checks">
            {checks.map((c) => (
              <li key={c.against}>
                <ContrastBadge {...c} />
              </li>
            ))}
          </ul>
        ) : (
          <span className="fd-muted">No aplica</span>
        )}
      </td>
    </tr>
  )
}

export type SemanticColorsProps = {
  /** Grupo de Figma: text, bg, border, icon, feedback o badge. */
  group: string
}

/** Tabla de los tokens semánticos de un grupo, con su uso y su contraste. */
export const SemanticColors = ({ group }: SemanticColorsProps) => {
  const g = getCollection('color-semantic').groups.find((x) => x.name === group)
  if (!g) throw new Error(`No existe el grupo ${group}`)
  return (
    <div className="fd-table-wrap">
      <table className="fd-table">
        <caption className="fd-group-title">{g.title}</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Token</th>
            <th scope="col">Primitivo y valor</th>
            <th scope="col">Cuándo usarlo</th>
            <th scope="col">Contraste</th>
          </tr>
        </thead>
        <tbody>
          {g.tokens.map((t) => (
            <TokenRow key={t.name} token={t} />
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Ejemplo del anillo de foco: 2px de border/focus por fuera del elemento. */
export const FocusRingExample = () => (
  <div className="fd-focus-demo">
    <button type="button" className="fd-focus-demo__button">
      Pulsa Tab para ver el foco
    </button>
    <span className="fd-focus-demo__static">Foco siempre visible (ejemplo)</span>
  </div>
)

export type MeasureScaleProps = {
  /** Grupo de medidas: space, radius, border-width o size. */
  group: 'space' | 'radius' | 'border-width' | 'size'
}

/** Escala visual de una familia de medidas. */
export const MeasureScale = ({ group }: MeasureScaleProps) => {
  const g = ['spacing', 'measures', 'sizes']
    .flatMap((id) => getCollection(id).groups)
    .find((x) => x.name === group)
  if (!g) throw new Error(`No existe el grupo ${group}`)
  return (
    <section aria-labelledby={`fd-measure-${group}`}>
      <h4 id={`fd-measure-${group}`} className="fd-group-title">
        {g.title}
      </h4>
      {g.description && <p className="fd-muted">{g.description}</p>}
      <ul className="fd-measures">
        {g.tokens.map((t) => (
          <li key={t.name} className="fd-measure">
            <span
              className={`fd-measure__sample fd-measure__sample--${group}`}
              style={{ '--fd-measure': varRef(t.name) } as CSSProperties}
            />
            <strong>{t.name}</strong>
            <span>{t.value}</span>
            <code>{cssVar(t.name)}</code>
          </li>
        ))}
      </ul>
    </section>
  )
}

export type MotionScaleProps = {
  /** Grupo de movimiento: duration o easing. */
  group: 'duration' | 'easing'
}

/** Milisegundos de un token de duración («300ms»). */
const millis = (token: Token) => parseFloat(resolveValue(token))

/** Camino SVG de una curva `cubic-bezier(a, b, c, d)` en un cuadrado de 48 × 48. */
const bezierPath = (value: string) => {
  const [a, b, c, d] = value.match(/-?\d*\.?\d+/g)?.map(Number) ?? [0, 0, 1, 1]
  const size = 48
  return `M 0 ${size} C ${a * size} ${size - b * size} ${c * size} ${size - d * size} ${size} 0`
}

/** Duraciones (barras proporcionales) y curva (dibujada) de las animaciones. */
export const MotionScale = ({ group }: MotionScaleProps) => {
  const g = getCollection('motion').groups.find((x) => x.name === group)
  if (!g) throw new Error(`No existe el grupo ${group}`)
  const longest = Math.max(...getCollection('motion').groups.find((x) => x.name === 'duration')!.tokens.map(millis))
  return (
    <section aria-labelledby={`fd-motion-${group}`}>
      <h4 id={`fd-motion-${group}`} className="fd-group-title">
        {g.title}
      </h4>
      {g.description && <p className="fd-muted">{g.description}</p>}
      <ul className="fd-measures">
        {g.tokens.map((t) => (
          <li key={t.name} className="fd-measure">
            {group === 'duration' ? (
              <span className="fd-motion__box" aria-hidden="true">
                <span className="fd-motion__track">
                  <span className="fd-motion__bar" style={{ '--fd-ratio': millis(t) / longest } as CSSProperties} />
                </span>
              </span>
            ) : (
              <span className="fd-motion__box" aria-hidden="true">
                <svg className="fd-motion__curve" width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <path d={bezierPath(t.value)} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </span>
            )}
            <strong>{t.name}</strong>
            <span>{group === 'duration' ? `${millis(t)} ms` : t.value}</span>
            <code>{cssVar(t.name)}</code>
          </li>
        ))}
      </ul>
    </section>
  )
}

// --- Tipografía ---

const TYPE_PROPS = ['font-family', 'font-weight', 'font-size', 'line-height', 'letter-spacing'] as const

/** Estilo en línea que aplica las cinco variables de un estilo de texto. */
const roleStyle = (role: string) =>
  Object.fromEntries(
    TYPE_PROPS.map((p) => [
      p.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()),
      `var(--typography-${role.replace(/\//g, '-')}-${p})`,
    ]),
  ) as CSSProperties

const WEIGHT_NAMES: Record<string, string> = {
  'weight/regular': 'Regular',
  'weight/semibold': 'SemiBold',
}

/** Resumen como en Figma: «Open Sans SemiBold · 28/36 · -0.2px». */
const roleSpec = (role: string) => {
  const t = (p: string) => findToken(`${role}/${p}`)
  const family = resolveValue(t('font-family')).split(',')[0].replace(/'/g, '')
  const weight = WEIGHT_NAMES[referenceOf(t('font-weight')) ?? ''] ?? resolveValue(t('font-weight'))
  const px = (p: string) => parseFloat(resolveValue(t(p)))
  return `${family} ${weight} · ${px('font-size')}/${px('line-height')} · ${px('letter-spacing')}px`
}

/**
 * WCAG considera «texto grande» el de 24px o más, o el de 18,66px o más en negrita (700).
 * Con texto grande basta un contraste de 3:1 en lugar de 4.5:1.
 */
const isLargeText = (role: string) => {
  const size = parseFloat(resolveValue(findToken(`${role}/font-size`)))
  const weight = Number(resolveValue(findToken(`${role}/font-weight`)))
  return size >= 24 || (size >= 18.66 && weight >= 700)
}

/** Muestra de un primitivo de tipografía, aplicándolo a un texto de ejemplo. */
const primitiveSample = (group: string, name: string): { text: string; style: CSSProperties } => {
  const value = varRef(name)
  const base: CSSProperties = { fontFamily: 'var(--font-family-sans)' }
  switch (group) {
    case 'family':
      return { text: 'Aa Bb Cc 0123', style: { fontFamily: value } }
    case 'weight':
      return { text: 'Aa Bb Cc', style: { ...base, fontWeight: value } }
    case 'size':
      return { text: 'Aa', style: { ...base, fontSize: value } }
    case 'letter-spacing':
      return { text: 'Configura tu escapada', style: { ...base, letterSpacing: value } }
    default:
      return { text: '', style: base }
  }
}

/** Primitivos de tipografía, en el mismo orden que en Figma. */
export const TypePrimitives = () => (
  <div className="fd-stack">
    {getCollection('typography-primitives').groups.map((group) => (
      <section key={group.name} aria-labelledby={`fd-type-${group.name}`}>
        <h4 id={`fd-type-${group.name}`} className="fd-group-title">
          {group.title}
        </h4>
        <ul className="fd-type-primitives">
          {group.tokens.map((t) => {
            const sample = primitiveSample(group.name, t.name)
            return (
              <li key={t.name} className="fd-type-primitive">
                {sample.text && (
                  <span className="fd-type-primitive__sample" style={sample.style}>
                    {sample.text}
                  </span>
                )}
                <strong>{t.name}</strong>
                <span>{t.value}</span>
                <code>{cssVar(t.name)}</code>
              </li>
            )
          })}
        </ul>
      </section>
    ))}
  </div>
)

/** Estilos de texto por rol, con su muestra, sus valores y cuándo usarlos. */
export const TypeStyles = () => (
  <div className="fd-table-wrap">
    <table className="fd-table">
      <caption className="fd-group-title">Estilos de texto</caption>
      <thead>
        <tr>
          <th scope="col">Estilo</th>
          <th scope="col">Muestra</th>
        </tr>
      </thead>
      <tbody>
        {getCollection('typography-semantic').groups.map((g) => (
          <tr key={g.name}>
            <th scope="row" className="fd-type-style__meta">
              <span className="fd-cell-stack">
                <strong>{g.name}</strong>
                <span>{roleSpec(g.name)}</span>
                <code>{`--typography-${g.name.replace(/\//g, '-')}-*`}</code>
                {g.description && <span className="fd-muted">{g.description}</span>}
                {isLargeText(g.name) && (
                  <span className="fd-contrast fd-contrast--pass">Texto grande (WCAG): basta 3:1</span>
                )}
              </span>
            </th>
            <td>
              <span className="fd-type-style__sample" style={roleStyle(g.name)}>
                {g.sample}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)
