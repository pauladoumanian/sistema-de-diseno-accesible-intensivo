// Bloques para documentar los fundamentos en Storybook.
// Solo usan tokens (ver AGENTS.md): los estilos están en foundations.css.
import type { CSSProperties } from 'react'
import './foundations.css'
import {
  contrastChecksFor,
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
        <strong>{token.name}</strong>
        <code>{cssVar(token.name)}</code>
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
  /** Grupo de Figma: text, bg, border, icon, action, badge, avatar, rating o score. */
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
  /** Grupo de medidas: space, radius o border-width. */
  group: 'space' | 'radius' | 'border-width'
}

/** Escala visual de una familia de medidas. */
export const MeasureScale = ({ group }: MeasureScaleProps) => {
  const g = getCollection('measures').groups.find((x) => x.name === group)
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

/** Etiqueta para lo que todavía no está en Figma. */
export const ProposalNote = () => (
  <p className="fd-proposal">
    <strong>Propuesta:</strong> pendiente de crear en Figma. Hasta entonces no es
    fuente de verdad: si Figma acaba con otros valores o nombres, manda Figma.
  </p>
)
