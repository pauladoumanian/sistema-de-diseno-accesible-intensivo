// Bloques para la documentación de los componentes (<Nombre>.mdx).
// Reproducen las secciones de la ficha de Figma: Variantes, Anatomía, Uso y
// Accesibilidad y código. Solo usan tokens (ver AGENTS.md): los estilos están en spec.css.
import type { CSSProperties, ReactNode } from 'react'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { ContrastBadge } from '../../foundations/components/DocBlocks'
import { contrastRatio, findToken, resolveValue } from '../../foundations/components/tokens'
import type { A11yContract } from './contract'
import '../../foundations/components/foundations.css'
import './doc-tokens.css'
import './spec.css'

// --- Cabecera: enlaces a la ficha de Figma y al patrón de la APG ---

export type DocLinksProps = {
  /** URL de la ficha del componente en Figma. */
  figma: string
  /** URL de la página del patrón en la APG (la misma de `contract.pattern.url`). Sin patrón, no se pone. */
  apg?: string
  /** Texto del enlace a Figma, si no lleva a una ficha. */
  figmaLabel?: string
  /** Nombre del patrón, para el texto del enlace: «Button». */
  pattern?: string
}

// Logotipo de Figma con sus cinco colores de marca (son los de la marca, no del sistema).
const FigmaIcon = () => (
  <svg className="cd-link-button__icon cd-link-button__icon--figma" viewBox="0 0 38 57" aria-hidden="true" focusable="false">
    <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
    <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
    <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
    <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
    <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
  </svg>
)

// Marca W3C: las letras en el color del texto y el 3 en el azul de la marca.
const W3cIcon = () => (
  <svg className="cd-link-button__icon cd-link-button__icon--w3c" viewBox="0 0 52 20" aria-hidden="true" focusable="false">
    <text
      x="0"
      y="16"
      fontFamily="Arial, Helvetica, sans-serif"
      fontWeight="800"
      fontSize="21"
      letterSpacing="-1.6"
      fill="currentColor"
    >
      W<tspan fill="#005A9C">3</tspan>C
    </text>
  </svg>
)

/** Los dos enlaces de la cabecera, como botoncitos con el icono de Figma y la marca W3C. */
export const DocLinks = ({ figma, figmaLabel = 'Ficha en Figma', apg, pattern }: DocLinksProps) => (
  <nav className="cd-links" aria-label="Referencias">
    <a className="cd-link-button" href={figma} target="_blank" rel="noreferrer">
      <FigmaIcon />
      {figmaLabel}
      <span className="cd-visually-hidden"> (se abre en una pestaña nueva)</span>
    </a>
    {apg && (
      <a className="cd-link-button" href={apg} target="_blank" rel="noreferrer">
        <W3cIcon />
        Patrón APG: {pattern}
        <span className="cd-visually-hidden"> (se abre en una pestaña nueva)</span>
      </a>
    )}
  </nav>
)

// --- Variantes ---

export type MatrixColumn = {
  /** Valor de `data-cell` de cada celda, para apuntar a ella con `globals.pseudo`. */
  key: string
  /** Estado o valor, como en Figma: «Enabled», «Hover»… */
  label: string
}

export type MatrixRow = {
  /** Variante, como en Figma: «Primary». */
  label: string
  /** Lo que va en la celda de cada columna. */
  render: (column: string) => ReactNode
}

export type StateMatrixProps = {
  /** Qué enseña la matriz: «Button: variantes y estados». */
  caption: string
  columns: MatrixColumn[]
  rows: MatrixRow[]
  /**
   * Columnas por tabla. Con más columnas, la matriz se parte en varias tablas seguidas,
   * como en la ficha de Figma (Enabled/Hover/Pressed y Focus/Disabled), para que quepa.
   */
  maxColumns?: number
}

/** Matriz de variantes y estados, como la de la ficha de Figma. Una instancia por celda. */
export const StateMatrix = ({ caption, columns, rows, maxColumns = 3 }: StateMatrixProps) => {
  const groups: MatrixColumn[][] = []
  for (let i = 0; i < columns.length; i += maxColumns) groups.push(columns.slice(i, i + maxColumns))
  return (
    <div className="cd-matrix-group">
      {groups.map((group, i) => (
        <div key={group[0].key} className="fd-table-wrap">
          <table className="cd-matrix">
            <caption className="cd-visually-hidden">
              {groups.length > 1 ? `${caption} (${i + 1} de ${groups.length})` : caption}
            </caption>
            <thead>
              <tr>
                <td />
                {group.map((c) => (
                  <th key={c.key} scope="col">
                    {c.label}
                  </th>
                ))}
                {/* Columnas vacías para que todas las tablas tengan el mismo ancho de celda. */}
                {Array.from({ length: maxColumns - group.length }, (_, j) => (
                  <td key={`vacia-${j}`} />
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  {group.map((c) => (
                    <td key={c.key}>
                      <div className="cd-matrix__cell" data-cell={c.key}>
                        {row.render(c.key)}
                      </div>
                    </td>
                  ))}
                  {Array.from({ length: maxColumns - group.length }, (_, j) => (
                    <td key={`vacia-${j}`} />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

// --- Anatomía ---

export type AnatomyPart = {
  name: string
  /** Qué es, su medida o su token y el motivo de accesibilidad. */
  description: string
  /** Número que sale en el marcador y en la leyenda: «1.1». Si falta, es la posición en la lista. */
  number?: string
}

/** Punto, palito y número sobre una parte (por defecto). */
export type AnatomyPointer = {
  kind?: 'pointer'
  /** Dónde está el punto sobre el componente, en % de su ancho: «50%». */
  x: string
  /** Dónde está el punto sobre el componente, en % de su alto: «25%». */
  y: string
  /** Hacia dónde sale el palito desde el punto. */
  side: 'top' | 'bottom'
  /** Largo del palito, con tokens: «var(--doc-space-10)». */
  length: string
}

/** Solo el número, pegado a una parte: «1.1» junto al title, «1.2» junto al icono de cerrar. */
export type AnatomyChip = {
  kind: 'chip'
  /** En % del ancho del componente. */
  x: string
  /** En % del alto del componente, o con tokens: «calc(var(--doc-space-10) / 2)». */
  y: string
}

/** Corchete a la derecha del componente, con el número y el nombre de la parte, como el del Lienzo de Figma. */
export type AnatomyBracket = {
  kind: 'bracket'
  /** Dónde empieza el corchete, medido desde arriba: «var(--doc-space-0)». */
  top: string
  /** Su alto, con tokens. Si falta, llega hasta `bottom`. */
  size?: string
  /** Dónde acaba, medido desde abajo: «var(--doc-space-0)». */
  bottom?: string
}

export type AnatomyMarker = AnatomyPointer | AnatomyChip | AnatomyBracket

export type AnatomyProps = {
  /** El componente en su estado más completo (Focus u Open). */
  children: ReactNode
  parts: AnatomyPart[]
  /** Un marcador por parte, en el mismo orden: punto sobre el componente, palito y número. */
  markers?: AnatomyMarker[]
  /** La leyenda debajo del dibujo, como en la ficha de Figma, en lugar de a su lado. */
  stacked?: boolean
}

const Marker = ({ number, className }: { number: string; className?: string }) => (
  <span className={['cd-marker', className].filter(Boolean).join(' ')}>{number}</span>
)

/** Anatomía: el componente y la leyenda numerada de sus partes. */
export const Anatomy = ({ children, parts, markers = [], stacked = false }: AnatomyProps) => (
  <div className={['cd-anatomy', stacked && 'cd-anatomy--stacked'].filter(Boolean).join(' ')}>
    <div className="cd-anatomy__canvas">
      <div className="cd-anatomy__stage">
        <div className="cd-anatomy__target">
          {children}
          {markers.map((m, i) => {
            const part = parts[i]
            const number = part?.number ?? String(i + 1)
            const key = part?.name ?? i
            if (m.kind === 'chip') {
              return (
                <span
                  key={key}
                  className="cd-chip"
                  style={{ insetInlineStart: m.x, insetBlockStart: m.y } as CSSProperties}
                  aria-hidden="true"
                >
                  <Marker number={number} />
                </span>
              )
            }
            if (m.kind === 'bracket') {
              return (
                <span
                  key={key}
                  className="cd-bracket"
                  style={{ insetBlockStart: m.top, insetBlockEnd: m.bottom, blockSize: m.size } as CSSProperties}
                  aria-hidden="true"
                >
                  <span className="cd-bracket__label">
                    <Marker number={number} />
                    <span>{part?.name}</span>
                  </span>
                </span>
              )
            }
            return (
              <span
                key={key}
                className={`cd-pointer cd-pointer--${m.side}`}
                style={{ insetInlineStart: m.x, insetBlockStart: m.y, '--pointer-length': m.length } as CSSProperties}
                aria-hidden="true"
              >
                <span className="cd-pointer__dot" />
                <span className="cd-pointer__line">
                  <Marker number={number} className="cd-pointer__marker" />
                </span>
              </span>
            )
          })}
        </div>
      </div>
    </div>
    <ol className="cd-anatomy__legend">
      {parts.map((part, i) => (
        <li key={part.name}>
          <Marker number={part.number ?? String(i + 1)} className="cd-marker--legend" />
          <span className="fd-cell-stack">
            <strong>{part.name}</strong>
            <span className="fd-muted">{part.description}</span>
          </span>
        </li>
      ))}
    </ol>
  </div>
)

// --- Uso ---

export type DoDontProps = {
  /** Escenario correcto, con el componente de verdad. */
  doExample: ReactNode
  /** La regla en positivo, concreta. */
  doText: string
  /** Escenario que muestra el error. */
  dontExample: ReactNode
  /** El error y a quién perjudica. */
  dontText: string
}

/** Pareja de tarjetas Haz y No hagas, como en la sección Uso de la ficha. */
export const DoDont = ({ doExample, doText, dontExample, dontText }: DoDontProps) => (
  <div className="cd-usage">
    <UsageCard kind="do" example={doExample} text={doText} />
    <UsageCard kind="dont" example={dontExample} text={dontText} />
  </div>
)

const UsageCard = ({ kind, example, text }: { kind: 'do' | 'dont'; example: ReactNode; text: string }) => (
  <figure className={`cd-usage__card cd-usage__card--${kind}`}>
    <div className="cd-usage__scene">{example}</div>
    <figcaption className="cd-usage__text">
      {/* El color no va solo: el símbolo y la palabra dicen si es correcto. */}
      <strong className={`cd-usage__label cd-usage__label--${kind}`}>
        <span aria-hidden="true">{kind === 'do' ? '✓' : '✕'}</span> {kind === 'do' ? 'Haz' : 'No hagas'}
      </strong>
      <span>{text}</span>
    </figcaption>
  </figure>
)

// --- Accesibilidad y código ---

export type ContractProps = {
  contract: A11yContract
}

/** Patrón de la APG, elemento HTML y avisos de la APG. */
export const PatternNote = ({ contract }: ContractProps) => (
  <div className="cd-pattern">
    <dl className="cd-pattern__facts">
      <div>
        <dt>Patrón APG</dt>
        <dd>
          {contract.pattern ? (
            <a href={contract.pattern.url}>{contract.pattern.name}</a>
          ) : (
            <>Sin patrón APG. {contract.noPatternReason}</>
          )}
        </dd>
      </div>
      <div>
        <dt>Elemento</dt>
        <dd>
          <code>{contract.element}</code>
        </dd>
      </div>
    </dl>
    {contract.apgWarnings.length > 0 && (
      <div className="cd-callout cd-callout--warning">
        <strong>Avisos de la APG</strong>
        <ul>
          {contract.apgWarnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
)

/** «Shift + Tab» → Shift + Tab con cada tecla en su <kbd>; «/» separa alternativas. */
const Keys = ({ keys }: { keys: string }) => (
  <span className="cd-keys">
    {keys.split(' / ').map((alt, i) => (
      <Fragment key={alt}>
        {i > 0 && <span className="fd-muted"> o </span>}
        {alt.split(' + ').map((k, j) => (
          <Fragment key={k}>
            {j > 0 && ' + '}
            <kbd className="cd-kbd">{k}</kbd>
          </Fragment>
        ))}
      </Fragment>
    ))}
  </span>
)

/** Tabla de teclado del contrato. Cada fila tiene su test en las stories. */
export const KeyboardTable = ({ contract }: ContractProps) =>
  contract.keyboard.length === 0 ? (
    <p className="fd-muted">No recibe el focus: no tiene interacción con teclado.</p>
  ) : (
    <div className="fd-table-wrap">
      <table className="fd-table">
        <caption className="cd-visually-hidden">Teclado de {contract.component}</caption>
        <thead>
          <tr>
            <th scope="col">Tecla</th>
            <th scope="col">Acción</th>
            <th scope="col">Test</th>
          </tr>
        </thead>
        <tbody>
          {contract.keyboard.map((k) => (
            <tr key={k.keys}>
              <th scope="row">
                <Keys keys={k.keys} />
                {k.optional && <span className="cd-tag">Opcional en la APG</span>}
              </th>
              <td>{k.action}</td>
              <td>
                <code>{k.story}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )

/** Roles, estados y propiedades ARIA del contrato. */
export const AriaTable = ({ contract }: ContractProps) => (
  <div className="fd-table-wrap">
    <table className="fd-table">
      <caption className="cd-visually-hidden">Roles, estados y propiedades de {contract.component}</caption>
      <thead>
        <tr>
          <th scope="col">Atributo</th>
          <th scope="col">Elemento</th>
          <th scope="col">Valor</th>
        </tr>
      </thead>
      <tbody>
        {contract.aria.map((a) => (
          <tr key={`${a.element}-${a.attribute}`}>
            <th scope="row">
              <code>{a.attribute}</code>
            </th>
            <td>{a.element}</td>
            <td>{a.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

/** Criterios WCAG que aplican y cómo se cumplen. */
export const WcagTable = ({ contract }: ContractProps) => (
  <div className="fd-table-wrap">
    <table className="fd-table">
      <caption className="cd-visually-hidden">Criterios WCAG de {contract.component}</caption>
      <thead>
        <tr>
          <th scope="col">Criterio</th>
          <th scope="col">Cómo se cumple</th>
        </tr>
      </thead>
      <tbody>
        {contract.wcag.map((w) => (
          <tr key={w.criterion}>
            <th scope="row">{w.criterion}</th>
            <td>{w.how}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

export type ContractListProps = ContractProps & {
  /** Qué lista del contrato: focus, figmaDifferences o manualChecks. */
  list: 'focus' | 'figmaDifferences' | 'manualChecks'
}

/** Una de las listas del contrato. Las pruebas manuales salen como casillas para repasar. */
export const ContractList = ({ contract, list }: ContractListProps) => {
  const items = contract[list]
  if (items.length === 0) return <p className="fd-muted">Ninguna.</p>
  return (
    <ul className={list === 'manualChecks' ? 'cd-list cd-list--checks' : 'cd-list'}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export type ContrastRow = {
  /** Parte y estado: «Label · Enabled». */
  part: string
  /** Token del texto o del elemento, con el nombre de Figma: «text/inverse». */
  foreground: string
  /** Token del fondo: «bg/action». */
  background: string
  /** Texto (4.5:1) o elemento gráfico, borde o focus (3:1). */
  kind: 'text' | 'non-text'
}

/** Contrastes de cada parte en cada estado, calculados con los valores de los tokens. */
export const ContrastTable = ({ rows }: { rows: ContrastRow[] }) => (
  <div className="fd-table-wrap">
    <table className="fd-table">
      <caption className="cd-visually-hidden">Contrastes</caption>
      <thead>
        <tr>
          <th scope="col">Parte y estado</th>
          <th scope="col">Color</th>
          <th scope="col">Fondo</th>
          <th scope="col">Contraste</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.part}>
            <th scope="row">{r.part}</th>
            <td>
              <code>{r.foreground}</code>
            </td>
            <td>
              <code>{r.background}</code>
            </td>
            <td>
              <ContrastBadge
                kind={r.kind}
                ratio={contrastRatio(resolveValue(findToken(r.foreground)), resolveValue(findToken(r.background)))}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

// --- Behavior: esquema de la animación de entrada y salida ---

export type MotionExampleProps = {
  /** Título del ejemplo, como en la ficha: «Ejemplo breakpoint XL @ 1280 px». */
  title: string
  /** Id de la story que se enseña dentro (`componentes-drawer--animation`). */
  storyId: string
  /** Ancho del viewport que se simula, en px. La story lo recibe de verdad: sus media queries responden a él. */
  width: number
  /** Alto del viewport que se simula, en px. */
  height: number
  /** Hacia dónde se mueve el componente: `horizontal` (derecha a izquierda) o `vertical` (de abajo arriba). */
  direction: 'horizontal' | 'vertical'
  /** Dónde empieza el componente al estar abierto, en % del ancho (horizontal): marca dónde nacen las flechas. */
  start?: string
}

/**
 * Esquema de Behavior, como el de la ficha: un viewport con la story dentro (se puede probar de
 * verdad) y las flechas Slide-in y Slide-out encima, que no tapan los clics.
 */
export const MotionExample = ({ title, storyId, width, height, direction, start = '67%' }: MotionExampleProps) => {
  const stage = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // El viewport se simula a su tamaño real y se encoge para caber en la página.
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / width))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])

  const style = {
    '--frame-width': width,
    '--frame-height': height,
    '--scale': scale,
    '--arrow-start': start,
  } as CSSProperties
  const horizontal = direction === 'horizontal'
  const arrows = horizontal
    ? [
        { kind: 'in', style: { '--arrow-top': '35%' } },
        { kind: 'out', style: { '--arrow-top': '62%' } },
      ]
    : [
        { kind: 'in', style: { '--arrow-side': '28%' } },
        { kind: 'out', style: { '--arrow-side': '28%' } },
      ]

  return (
    <figure className="cd-motion">
      <figcaption className="cd-motion__title">{title}</figcaption>
      <div ref={stage} className="cd-motion__stage" style={style}>
        <div className="cd-motion__frame">
          <iframe
            className="cd-motion__iframe"
            title={`${title}: pulsa «Abrir drawer» para ver cómo entra y cómo sale`}
            src={`iframe.html?id=${storyId}&viewMode=story`}
          />
        </div>
        <div className={`cd-motion__arrows cd-motion__arrows--${direction}`} aria-hidden="true">
          {arrows.map(({ kind, style: arrowStyle }) => (
            <span key={kind} className={`cd-motion__arrow cd-motion__arrow--${kind}`} style={arrowStyle as CSSProperties}>
              <span className="cd-motion__label">{kind === 'in' ? 'Slide-in' : 'Slide-out'}</span>
            </span>
          ))}
        </div>
      </div>
    </figure>
  )
}
