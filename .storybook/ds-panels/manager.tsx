// Paneles de Storybook del sistema de diseño: «Tokens» y «Lector de pantalla».
import React, { useEffect, useState } from 'react'
import { addons, types, useChannel, useParameter } from 'storybook/manager-api'
import { AddonPanel } from 'storybook/internal/components'
import { styled } from 'storybook/theming'
import { contrastRatio, textLevel } from '../../src/foundations/components/tokens'
import type { SpeechPlan, SpeechStep, TokenUse } from './preview'

const Body = styled.div(({ theme }) => ({
  padding: theme.layoutMargin * 2,
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
  lineHeight: 1.5,
  'h3': { margin: `${theme.layoutMargin * 2}px 0 ${theme.layoutMargin}px`, fontSize: theme.typography.size.s3 },
  'p': { margin: `0 0 ${theme.layoutMargin}px`, maxWidth: '72ch' },
}))

const Swatch = styled.span<{ color: string }>(({ theme, color }) => ({
  display: 'inline-block',
  verticalAlign: 'middle',
  marginRight: theme.layoutMargin,
  width: 14,
  height: 14,
  borderRadius: 3,
  border: `1px solid ${theme.appBorderColor}`,
  background: color,
}))

const Action = styled.button(({ theme }) => ({
  padding: `${theme.layoutMargin / 2}px ${theme.layoutMargin * 1.5}px`,
  fontSize: theme.typography.size.s1,
  border: `1px solid ${theme.input.border}`,
  borderRadius: theme.input.borderRadius,
  background: theme.background.content,
  color: theme.color.defaultText,
  fontFamily: 'inherit',
  fontWeight: theme.typography.weight.bold,
  cursor: 'pointer',
}))

const Log = styled.ol(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.appBorderRadius,
  fontFamily: theme.typography.fonts.mono,
  li: {
    display: 'grid',
    gridTemplateColumns: '3ch 12ch 1fr',
    gap: theme.layoutMargin * 2,
    padding: `${theme.layoutMargin}px ${theme.layoutMargin * 2}px`,
    borderBottom: `1px solid ${theme.appBorderColor}`,
  },
  'li:last-child': { borderBottom: 'none' },
}))

const isHex = (value: string) => /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value)
const px = (value: string) => parseFloat(value)

type State = 'enabled' | 'hover' | 'pressed' | 'disabled'
const STATES: { state: State; label: string }[] = [
  { state: 'enabled', label: 'Enabled' },
  { state: 'hover', label: 'Hover' },
  { state: 'pressed', label: 'Pressed' },
  { state: 'disabled', label: 'Disabled' },
]

const stateOf = (variable: string): State =>
  variable.endsWith('-hover') ? 'hover' : variable.endsWith('-pressed') ? 'pressed' : variable.endsWith('-disabled') ? 'disabled' : 'enabled'

const Section = styled.section(({ theme }) => ({
  marginBottom: theme.layoutMargin * 3,
  h3: { margin: `0 0 ${theme.layoutMargin}px`, fontSize: theme.typography.size.s2, color: theme.color.mediumdark, fontWeight: theme.typography.weight.regular },
}))

const Cards = styled.div(({ theme }) => ({ display: 'flex', flexWrap: 'wrap', gap: theme.layoutMargin * 2 }))

const Card = styled.div(({ theme }) => ({
  display: 'grid',
  gap: theme.layoutMargin,
  justifyItems: 'center',
  width: 168,
  padding: theme.layoutMargin * 2,
  border: `1px solid ${theme.appBorderColor}`,
  borderRadius: theme.appBorderRadius,
  fontSize: theme.typography.size.s1,
  textAlign: 'center',
}))

const Mini = styled.div<{ bg: string; fg: string; border?: string }>(({ bg, fg, border, theme }) => ({
  padding: `${theme.layoutMargin * 1.2}px ${theme.layoutMargin * 3}px`,
  borderRadius: 9999,
  background: bg,
  color: fg,
  border: border ? `1px solid ${border}` : '1px solid transparent',
  fontWeight: theme.typography.weight.bold,
  fontSize: theme.typography.size.s2,
}))

const Chip = styled.span(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.layoutMargin / 2,
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
  color: theme.color.mediumdark,
}))

const Badge = styled.span<{ ok: boolean }>(({ ok, theme }) => ({
  padding: `1px ${theme.layoutMargin}px`,
  borderRadius: theme.appBorderRadius,
  background: ok ? theme.background.positive : theme.background.negative,
  color: ok ? theme.color.positiveText : theme.color.negativeText,
  fontSize: theme.typography.size.s1,
}))

const Bar = styled.div<{ width: number }>(({ width, theme }) => ({
  height: theme.layoutMargin * 1.5,
  width,
  maxWidth: '100%',
  borderRadius: 2,
  background: theme.color.secondary,
}))

const Row = styled.div(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '17ch 160px 5ch auto',
  justifyContent: 'start',
  alignItems: 'center',
  gap: theme.layoutMargin * 2,
  padding: `${theme.layoutMargin / 2}px 0`,
  fontSize: theme.typography.size.s1,
  code: { fontFamily: theme.typography.fonts.mono },
}))

const Sample = styled.div<{ font: string; size: string; weight: string; lineHeight: string }>(({ font, size, weight, lineHeight }) => ({
  fontFamily: font,
  fontSize: size,
  fontWeight: Number(weight),
  lineHeight,
  fontSynthesis: 'none',
}))

const Dot = ({ color }: { color: string }) => <Swatch color={color} />

const ColorCards = ({ tokens }: { tokens: TokenUse[] }) => {
  const colors = tokens.filter((t) => t.variable.startsWith('--color-'))
  const kind = (t: TokenUse) => t.variable.split('-')[3]
  const pick = (role: string, state: State) =>
    colors.find((t) => kind(t) === role && stateOf(t.variable) === state && !t.variable.includes('focus')) ??
    colors.find((t) => kind(t) === role && stateOf(t.variable) === 'enabled' && !t.variable.includes('focus'))
  const other = colors.filter((t) => t.variable.includes('focus'))
  if (colors.length === 0) return null
  // Sin variantes de estado (hover, pressed, disabled) no hay tarjetas por estado: un color por fila.
  if (!colors.some((t) => stateOf(t.variable) !== 'enabled')) {
    return (
      <Section>
        <h3>Color</h3>
        {colors.map((t) => (
          <Row key={t.variable}>
            <Chip><Dot color={t.value} />{t.figma ?? t.variable}</Chip>
            <span />
            <code>{t.value}</code>
            <span>{t.properties.join(', ')}</span>
          </Row>
        ))}
      </Section>
    )
  }
  return (
    <Section>
      <h3>Color, por estado</h3>
      <Cards>
        {STATES.map(({ state, label }) => {
          const bg = pick('bg', state)
          const fg = state === 'disabled' ? colors.find((t) => t.variable === '--color-text-disabled') ?? pick('text', state) : pick('text', state)
          const border = state === 'disabled' ? colors.find((t) => t.variable === '--color-border-disabled') : pick('border', state)
          if (!bg || !fg) return null
          const ratio = isHex(bg.value) && isHex(fg.value) ? contrastRatio(fg.value, bg.value) : null
          return (
            <Card key={state}>
              <Mini bg={bg.value} fg={fg.value} border={border?.value}>Continuar</Mini>
              <strong>{label}</strong>
              <Chip><Dot color={bg.value} />{bg.figma ?? bg.variable}</Chip>
              <Chip><Dot color={fg.value} />{fg.figma ?? fg.variable}</Chip>
              {border ? <Chip><Dot color={border.value} />{border.figma ?? border.variable}</Chip> : null}
              {state === 'disabled' ? (
                <Badge ok>exento</Badge>
              ) : ratio ? (
                <Badge ok={ratio >= 4.5}>{ratio.toFixed(1)} : 1 · {textLevel(ratio)}</Badge>
              ) : null}
            </Card>
          )
        })}
      </Cards>
      {other.length ? (
        <p>
          {other.map((t) => (
            <Chip key={t.variable}><Dot color={t.value} />{t.figma ?? t.variable}</Chip>
          ))}
        </p>
      ) : null}
    </Section>
  )
}

const TypographyCards = ({ tokens }: { tokens: TokenUse[] }) => {
  const styles = new Map<string, Record<string, string>>()
  for (const t of tokens.filter((t) => t.variable.startsWith('--typography-'))) {
    const m = t.variable.match(/^--typography-(.+)-(font-family|font-weight|font-size|line-height|letter-spacing)$/)
    if (!m) continue
    styles.set(m[1], { ...styles.get(m[1]), [m[2]]: t.value })
  }
  if (styles.size === 0) return null
  return (
    <Section>
      <h3>Tipografía</h3>
      <Cards>
        {[...styles].map(([name, v]) => (
          <Card key={name} style={{ justifyItems: 'start', textAlign: 'left' }}>
            <Sample font={v['font-family']} size={v['font-size']} weight={v['font-weight']} lineHeight={v['line-height']}>
              Aa Continuar
            </Sample>
            <strong>{name.replace('-', '/')}</strong>
            <Chip>
              {v['font-family']?.split(',')[0].replace(/'/g, '')} · {v['font-weight']} · {v['font-size']} / {v['line-height']}
            </Chip>
          </Card>
        ))}
      </Cards>
    </Section>
  )
}

const MeasureRows = ({ tokens }: { tokens: TokenUse[] }) => {
  const measures = tokens.filter((t) => /^--(space|size)-/.test(t.variable))
  if (measures.length === 0) return null
  return (
    <Section>
      <h3>Medidas</h3>
      {measures.map((t) => (
        <Row key={t.variable}>
          <code>{t.figma ?? t.variable}</code>
          <Bar width={px(t.value) * 3} />
          <code>{t.value}</code>
          <span>{t.properties.join(', ')}</span>
        </Row>
      ))}
    </Section>
  )
}

/** Para qué se usa un token de forma o borde, en palabras. */
const usage = (property: string) =>
  property.startsWith('outline') ? 'anillo de focus' : property.startsWith('border-radius') ? 'esquinas' : property.startsWith('border') ? 'borde' : property

const ShapeCards = ({ tokens }: { tokens: TokenUse[] }) => {
  const shapes = tokens.filter((t) => /^--(radius|border-width)-/.test(t.variable))
  if (shapes.length === 0) return null
  return (
    <Section>
      <h3>Forma y borde</h3>
      <Cards>
        {shapes.map((t) => (
          <Card key={t.variable}>
            {t.variable.startsWith('--radius-') ? (
              <ShapeBox style={{ borderRadius: Math.min(px(t.value), 22) }} />
            ) : (
              <ShapeLine style={{ height: px(t.value) }} />
            )}
            <Chip>{t.figma ?? t.variable}</Chip>
            <Chip>{t.value === '9999px' ? 'full' : t.value}</Chip>
            <Chip>{[...new Set(t.properties.map(usage))].join(', ')}</Chip>
          </Card>
        ))}
      </Cards>
    </Section>
  )
}

const ShapeBox = styled.div(({ theme }) => ({
  width: 54,
  height: 30,
  background: theme.background.hoverable,
  border: `1px solid ${theme.color.mediumdark}`,
}))

const ShapeLine = styled.div(({ theme }) => ({ width: 54, background: theme.color.mediumdark }))

const TokensPanel = ({ active }: { active: boolean }) => {
  const [tokens, setTokens] = useState<TokenUse[] | null>(null)
  const emit = useChannel({ 'ds/tokens': (data: TokenUse[]) => setTokens(data) })
  useEffect(() => {
    if (active) emit('ds/tokens/request')
  }, [active, emit])
  return (
    <AddonPanel active={active}>
      <Body>
        <p>Los tokens que usa el CSS de lo que se ve en esta story. Cambian con las props: pruébalo en Controls.</p>
        {!tokens ? null : tokens.length === 0 ? (
          <p>Esta story no usa ningún token.</p>
        ) : (
          <>
            <ColorCards tokens={tokens} />
            <TypographyCards tokens={tokens} />
            <MeasureRows tokens={tokens} />
            <ShapeCards tokens={tokens} />
          </>
        )}
      </Body>
    </AddonPanel>
  )
}

const SpeechLog = ({ steps }: { steps: SpeechStep[] }) => (
  <Log>
    {steps.map((s, i) => (
      <li key={`${i}-${s.phrase}`}>
        <span>{i + 1}</span>
        <span>{s.label}</span>
        <span>{s.phrase}</span>
      </li>
    ))}
  </Log>
)

const SpeechPanel = ({ active }: { active: boolean }) => {
  const plan = useParameter<SpeechPlan | undefined>('screenReader', undefined)
  const [walk, setWalk] = useState<SpeechStep[] | null>(null)
  const [ran, setRan] = useState<SpeechStep[] | null>(null)
  const emit = useChannel({
    'ds/speech/walked': (data: SpeechStep[]) => setWalk(data),
    'ds/speech/ran': (data: SpeechStep[]) => setRan(data),
    storyRendered: () => {
      setRan(null)
      setTimeout(() => emit('ds/speech/walk'), 100)
    },
  })
  useEffect(() => {
    if (active) emit('ds/speech/walk')
  }, [active, emit])
  return (
    <AddonPanel active={active}>
      <Body>
        <p>
          Lo que anunciaría un lector de pantalla en esta historia. Lo calcula el lector virtual de Guidepup a partir del
          DOM y de las especificaciones de W3C: los roles y estados salen en inglés («button», «selected») y la forma de
          hablar no es la de VoiceOver ni la de NVDA. No sustituye a probar con un lector real.
        </p>
        {plan ? (
          <>
            <h3>Prueba de la historia</h3>
            <p>Los pasos de la prueba no se ejecutan al abrir la historia. Ejecútala para ver, paso a paso, lo que anuncia el lector.</p>
            <Action type="button" onClick={() => emit('ds/speech/run', plan)}>
              Ejecutar la prueba
            </Action>
            {ran ? <SpeechLog steps={ran} /> : null}
          </>
        ) : null}
        <h3>Recorrido completo</h3>
        <p>Todo el lienzo de principio a fin, como quien lo escucha con las flechas del lector.</p>
        <Action type="button" onClick={() => emit('ds/speech/walk')}>
          Volver a recorrer
        </Action>
        {walk ? <SpeechLog steps={walk} /> : null}
      </Body>
    </AddonPanel>
  )
}

addons.register('ds/panels', (api) => {
  // Las stories que declaran pasos de lector de pantalla (`parameters.screenReader.steps`, como
  // «Teclado») abren este panel solas: es donde se oye lo que anuncia la prueba. Al pasar a otra
  // story se vuelve a la pestaña que había (por defecto, Controls).
  const CONTROLS = 'storybook/controls/panel'
  const SPEECH = 'ds/speech'
  let before: string | undefined
  api.on('storyPrepared', ({ parameters }: { parameters?: { screenReader?: { steps?: unknown[] } } }) => {
    if (parameters?.screenReader?.steps?.length) {
      const current = api.getSelectedPanel()
      if (current !== SPEECH) before = current
      api.togglePanel(true)
      api.setSelectedPanel(SPEECH)
    } else if (api.getSelectedPanel() === SPEECH) {
      api.setSelectedPanel(before ?? CONTROLS)
      before = undefined
    }
  })
  addons.add('ds/tokens', { type: types.PANEL, title: 'Tokens', render: ({ active }) => <TokensPanel active={!!active} /> })
  addons.add('ds/speech', {
    type: types.PANEL,
    title: 'Lector de pantalla',
    render: ({ active }) => <SpeechPanel active={!!active} />,
  })
})
