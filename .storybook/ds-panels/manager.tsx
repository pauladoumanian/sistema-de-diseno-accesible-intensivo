// Paneles de Storybook del sistema de diseño: «Tokens» y «Lector de pantalla».
import React, { useEffect, useState } from 'react'
import { addons, types, useChannel, useParameter } from 'storybook/manager-api'
import { AddonPanel } from 'storybook/internal/components'
import { styled } from 'storybook/theming'
import type { SpeechPlan, SpeechStep, TokenUse } from './preview'

const Body = styled.div(({ theme }) => ({
  padding: theme.layoutMargin * 2,
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
  lineHeight: 1.5,
  'h3': { margin: `${theme.layoutMargin * 2}px 0 ${theme.layoutMargin}px`, fontSize: theme.typography.size.s3 },
  'p': { margin: `0 0 ${theme.layoutMargin}px`, maxWidth: '72ch' },
}))

const Table = styled.table(({ theme }) => ({
  borderCollapse: 'collapse',
  width: '100%',
  'th, td': {
    padding: `${theme.layoutMargin}px ${theme.layoutMargin * 2}px`,
    textAlign: 'left',
    borderBottom: `1px solid ${theme.appBorderColor}`,
    verticalAlign: 'top',
  },
  code: { fontFamily: theme.typography.fonts.mono },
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

const isColor = (value: string) => /^(#|rgb|hsl)/i.test(value)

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
          <Table>
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Valor</th>
                <th scope="col">Propiedades</th>
              </tr>
            </thead>
            <tbody>
              {tokens.map((t) => (
                <tr key={t.variable}>
                  <td>
                    <code>{t.variable}</code>
                    {t.figma ? <div>{t.figma}</div> : null}
                  </td>
                  <td>
                    {isColor(t.value) ? <Swatch color={t.value} /> : null}
                    <code>{t.value}</code>
                  </td>
                  <td>{t.properties.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </Table>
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

addons.register('ds/panels', () => {
  addons.add('ds/tokens', { type: types.PANEL, title: 'Tokens', render: ({ active }) => <TokensPanel active={!!active} /> })
  addons.add('ds/speech', {
    type: types.PANEL,
    title: 'Lector de pantalla',
    render: ({ active }) => <SpeechPanel active={!!active} />,
  })
})
