// Bloques para documentar los fundamentos en Storybook. Cada página repite un frame de la página
// «Foundations» de Figma: mismas secciones, mismas columnas y mismo orden.
// Los estilos están en foundations.css y usan los tokens de la documentación (--doc-*).
import type { CSSProperties, ReactNode } from 'react'
import '../../components/docs/doc-tokens.css'
import './foundations.css'
import {
  contrastRatio,
  cssVar,
  figmaName,
  findToken,
  getCollection,
  nonTextChecks,
  nonTextLevel,
  referenceOf,
  resolveValue,
  textChecks,
  textLevel,
  type Token,
  type TokenGroup,
} from './tokens'

const varRef = (name: string) => `var(${cssVar(name)})`

const groupOf = (collection: string, name: string): TokenGroup => {
  const group = getCollection(collection).groups.find((g) => g.name === name)
  if (!group) throw new Error(`No existe el grupo ${name}`)
  return group
}

/** Valor que se enseña: hex en mayúsculas y, si tiene transparencia, su porcentaje. */
const displayValue = (hex: string) => {
  const h = hex.toUpperCase()
  if (h.length !== 9) return h
  const alpha = Math.round((parseInt(h.slice(7), 16) / 255) * 100)
  return `${h.slice(0, 7)} · ${alpha}%`
}

/** «16px» -> «16 px», «300ms» -> «300 ms». Lo que no es una medida se queda igual. */
const displayMeasure = (value: string) => value.replace(/^(-?[\d.]+)(px|ms)$/, '$1 $2')

/** Sección de una página: un título y su contenido. */
const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="fd-section" aria-labelledby={id}>
    <h2 id={id} className="fd-group-title">
      {title}
    </h2>
    {children}
  </section>
)

type SheetProps = { labelledBy: string; columns: string[]; children: ReactNode }

/** Tabla con el aspecto de las fichas de Figma. `sb-unstyled` quita el estilo de tabla de Storybook. */
const Sheet = ({ labelledBy, columns, children }: SheetProps) => (
  <div className="fd-table-wrap sb-unstyled">
    <table className="fd-table fd-table--sheet" aria-labelledby={labelledBy}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
)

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
        <code>{varRef(name)}</code>
      </figcaption>
    </figure>
  )
}

/** Todas las familias de la paleta base, en el mismo orden que en Figma. */
export const ColorPrimitives = () => (
  <div className="fd-stack">
    {getCollection('color-primitives').groups.map((group) => (
      <Section key={group.name} id={`fd-family-${group.name}`} title={group.title}>
        <div className="fd-swatches sb-unstyled">
          {group.tokens.map((t) => (
            <Swatch key={t.name} name={t.name} />
          ))}
        </div>
      </Section>
    ))}
  </div>
)

export type ContrastBadgeProps = {
  /** Ratio de contraste, p. ej. 4.6 */
  ratio: number
  /** Texto (4.5:1, 3:1 si es grande) o elemento gráfico (3:1). */
  kind: 'text' | 'non-text'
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

export type SemanticColorsProps = {
  /** Grupo de Figma: text, bg, border, icon, feedback o badge. */
  group: string
}

/** Tabla de los tokens semánticos de un grupo: función, primitivo al que apunta, valor y CSS. */
export const SemanticColors = ({ group }: SemanticColorsProps) => {
  const g = groupOf('color-semantic', group)
  const id = `fd-semantic-${group}`
  return (
    <Section id={id} title={g.title}>
      <Sheet labelledBy={id} columns={['Muestra', 'Token', 'Función', 'Apunta a', 'Valor', 'CSS']}>
        {g.tokens.map((t) => (
          <tr key={t.name}>
            <td>
              <span className="fd-row-chip" style={{ '--fd-chip': varRef(t.name) } as CSSProperties} />
            </td>
            <th scope="row">{t.name}</th>
            <td>{t.usage}</td>
            <td>{referenceOf(t)}</td>
            <td className="fd-nowrap">{displayValue(resolveValue(t))}</td>
            <td>
              <code>{varRef(t.name)}</code>
            </td>
          </tr>
        ))}
      </Sheet>
    </Section>
  )
}

export type ContrastPairsProps = {
  /** Texto (mínimo 4,5:1) o elementos no textuales: bordes e iconos (mínimo 3:1). */
  kind: 'text' | 'non-text'
}

/** «4,5:1». Se trunca, no se redondea: un 4,49 no puede leerse como 4,5. */
const displayRatio = (ratio: number) => `${(Math.floor(ratio * 10) / 10).toFixed(1).replace('.', ',')}:1`

/** Combinaciones de color del sistema con su contraste, calculado con los valores de los tokens. */
export const ContrastPairs = ({ kind }: ContrastPairsProps) => {
  const isText = kind === 'text'
  const id = `fd-contrast-${kind}`
  return (
    <Section id={id} title={isText ? 'Texto' : 'Elementos no textuales'}>
      <Sheet
        labelledBy={id}
        columns={['Muestra', isText ? 'Texto' : 'Elemento', 'Fondo', 'Contraste', 'Mínimo', 'Resultado']}
      >
        {(isText ? textChecks : nonTextChecks).map(({ token, against }) => {
          const ratio = contrastRatio(resolveValue(findToken(token)), resolveValue(findToken(against)))
          const exempt = token.endsWith('/disabled')
          const shape = isText ? 'text' : token.split('/')[0]
          return (
            <tr key={`${token} ${against}`}>
              <td>
                <span
                  className={`fd-pair fd-pair--${shape}`}
                  style={{ '--fd-fg': varRef(token), '--fd-bg': varRef(against) } as CSSProperties}
                  aria-hidden="true"
                >
                  {isText && 'Aa'}
                </span>
              </td>
              <th scope="row">{token}</th>
              <td>{against}</td>
              <td>{displayRatio(ratio)}</td>
              <td>{exempt ? '—' : isText ? '4,5:1' : '3:1'}</td>
              <td className="fd-result">
                {exempt ? 'Exento' : ratio >= (isText ? 4.5 : 3) ? 'Cumple AA' : 'No cumple'}
              </td>
            </tr>
          )
        })}
      </Sheet>
    </Section>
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
  /** Grupo de medidas: space, radius, border-width, control o target. */
  group: 'space' | 'radius' | 'border-width' | 'control' | 'target'
}

const MEASURE_COLLECTION: Record<MeasureScaleProps['group'], string> = {
  space: 'spacing',
  radius: 'measures',
  'border-width': 'measures',
  control: 'sizes',
  target: 'sizes',
}

type MeasureTableProps = { id: string; group: TokenGroup; sample: (token: Token) => ReactNode }

const MeasureTable = ({ id, group, sample }: MeasureTableProps) => (
  <Section id={id} title={group.title}>
    <Sheet labelledBy={id} columns={['Muestra', 'Token', 'Valor', 'CSS']}>
      {group.tokens.map((t) => (
        <tr key={t.name}>
          <td className="fd-sample-cell">{sample(t)}</td>
          <th scope="row">{t.name}</th>
          <td>{displayMeasure(t.value)}</td>
          <td>
            <code>{varRef(t.name)}</code>
          </td>
        </tr>
      ))}
    </Sheet>
  </Section>
)

/** Escala visual de una familia de medidas. */
export const MeasureScale = ({ group }: MeasureScaleProps) => (
  <MeasureTable
    id={`fd-measure-${group}`}
    group={groupOf(MEASURE_COLLECTION[group], group)}
    sample={(t) =>
      // Un espacio de 0 no se ve: sin muestra, como en Figma.
      group === 'space' && parseFloat(t.value) === 0 ? null : (
        <span
          className={`fd-measure__sample fd-measure__sample--${group}`}
          style={{ '--fd-measure': varRef(t.name) } as CSSProperties}
        />
      )
    }
  />
)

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
  const g = groupOf('motion', group)
  const longest = Math.max(...groupOf('motion', 'duration').tokens.map(millis))
  return (
    <MeasureTable
      id={`fd-motion-${group}`}
      group={g}
      sample={(t) => (
        <span className="fd-motion__box" aria-hidden="true">
          {group === 'duration' ? (
            <span className="fd-motion__track">
              <span className="fd-motion__bar" style={{ '--fd-ratio': millis(t) / longest } as CSSProperties} />
            </span>
          ) : (
            <svg className="fd-motion__curve" width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d={bezierPath(t.value)} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </span>
      )}
    />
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

/** Valor como en Figma: «Open Sans», «SemiBold», «28 px». */
const displayType = (token: Token) => {
  const primitive = referenceOf(token) ?? token.name
  if (WEIGHT_NAMES[primitive]) return WEIGHT_NAMES[primitive]
  return displayMeasure(resolveValue(token).split(',')[0].replace(/'/g, ''))
}

/** Primitivos de tipografía, en tarjetas y en el mismo orden que en Figma. */
export const TypePrimitives = () => (
  <div className="fd-stack">
    {getCollection('typography-primitives').groups.map((group) => (
      <Section key={group.name} id={`fd-type-${group.name}`} title={group.title}>
        <ul className="fd-cards sb-unstyled">
          {group.tokens.map((t) => (
            <li key={t.name} className="fd-card">
              <strong>{displayType(t).replace(' px', '')}</strong>
              <span>{t.name}</span>
              <code>{varRef(t.name)}</code>
            </li>
          ))}
        </ul>
      </Section>
    ))}
  </div>
)

/** Estilos de texto por rol: función, muestra, resumen y sus cinco variables. */
export const TypeStyles = () => (
  <div className="fd-stack">
    {getCollection('typography-semantic').groups.map((g) => {
      const id = `fd-role-${g.name.replace(/\//g, '-')}`
      return (
        <Section key={g.name} id={id} title={g.name}>
          <div className="fd-role sb-unstyled">
            <span className="fd-muted">Función: {g.description}</span>
            <span className="fd-role__sample" style={roleStyle(g.name)}>
              {g.sample}
            </span>
            <span className="fd-muted">{roleSpec(g.name)}</span>
          </div>
          <Sheet labelledBy={id} columns={['Token', 'Apunta a', 'Valor', 'CSS']}>
            {g.tokens.map((t) => {
              const ref = referenceOf(t)
              return (
                <tr key={t.name}>
                  <th scope="row">{figmaName(t.name)}</th>
                  <td>{ref && figmaName(ref)}</td>
                  <td className="fd-nowrap">{displayType(t)}</td>
                  <td>
                    <code>{varRef(t.name)}</code>
                  </td>
                </tr>
              )
            })}
          </Sheet>
        </Section>
      )
    })}
  </div>
)
