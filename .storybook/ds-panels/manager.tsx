// Paneles de Storybook del sistema de diseño: «Tokens», «Teclado» y «Lector de pantalla».
import React, { useEffect, useState } from 'react'
import { addons, types, useChannel, useParameter } from 'storybook/manager-api'
import { AddonPanel } from 'storybook/internal/components'
import { styled } from 'storybook/theming'
import type { KeyBinding } from '../../src/components/docs/contract'
import type { SpeechPlan, SpeechStep } from './preview'
import type { TokensData, TokenSection } from './token-uses'

const Body = styled.div(({ theme }) => ({
  padding: theme.layoutMargin * 2,
  color: theme.color.defaultText,
  fontSize: theme.typography.size.s2,
  lineHeight: 1.5,
  'h3': { margin: `${theme.layoutMargin * 2}px 0 ${theme.layoutMargin}px`, fontSize: theme.typography.size.s3 },
  'p': { margin: `0 0 ${theme.layoutMargin}px`, maxWidth: '72ch' },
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

const TableScroll = styled.div({ overflowX: 'auto' })

const Table = styled.table(({ theme }) => ({
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: theme.typography.size.s1,
  textAlign: 'left',
  'th, td': {
    padding: `${theme.layoutMargin * 0.8}px ${theme.layoutMargin * 1.5}px`,
    border: `1px solid ${theme.appBorderColor}`,
    verticalAlign: 'top',
    fontWeight: theme.typography.weight.regular,
  },
  'thead th': { fontWeight: theme.typography.weight.bold, whiteSpace: 'nowrap' },
  'th[scope="rowgroup"]': { background: theme.background.hoverable, fontWeight: theme.typography.weight.bold },
  code: { fontFamily: theme.typography.fonts.mono, whiteSpace: 'nowrap' },
}))

const COLUMNS = ['Token', 'Valor', 'Parte', 'Variante', 'Estado', 'Se usa en']

const TokensTable = ({ sections }: { sections: TokenSection[] }) => (
  <TableScroll tabIndex={0} role="region" aria-label="Tokens del componente">
    <Table>
      <thead>
        <tr>
          {COLUMNS.map((c) => (
            <th key={c} scope="col">{c}</th>
          ))}
        </tr>
      </thead>
      {sections.map(({ title, rows }) => (
        <tbody key={title}>
          <tr>
            <th colSpan={COLUMNS.length} scope="rowgroup">{title}</th>
          </tr>
          {rows.map((row) =>
            row.places.map((place, i) => (
              <tr key={`${row.name}-${i}`}>
                {i === 0 ? (
                  <>
                    <th scope="row" rowSpan={row.places.length}><code>{row.name}</code></th>
                    <td rowSpan={row.places.length}><code>{row.value}</code></td>
                  </>
                ) : null}
                <td>{place.part}</td>
                <td>{place.variants.join(' · ') || 'Todas'}</td>
                <td>{place.states.join(', ') || 'Todos'}</td>
                <td>{place.uses.join(', ')}</td>
              </tr>
            )),
          )}
        </tbody>
      ))}
    </Table>
  </TableScroll>
)

const TokensPanel = ({ active }: { active: boolean }) => {
  const [data, setData] = useState<TokensData | null>(null)
  const emit = useChannel({ 'ds/tokens': (next: TokensData) => setData(next) })
  useEffect(() => {
    if (active) emit('ds/tokens/request')
  }, [active, emit])
  return (
    <AddonPanel active={active}>
      <Body>
        <p>
          Los tokens de la variante que se está viendo y dónde sale cada uno. Cambian con los controles.
          {data?.shown.length ? <> Ahora: <strong>{data.shown.join(' · ')}</strong>.</> : null}
        </p>
        {!data ? null : data.sections.length === 0 ? <p>Esta story no usa ningún token.</p> : <TokensTable sections={data.sections} />}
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

const KeyboardPanel = ({ active }: { active: boolean }) => {
  const keys = useParameter<KeyBinding[] | undefined>('keyboard', undefined)
  return (
    <AddonPanel active={active}>
      <Body>
        {!keys?.length ? (
          <p>Esta story no tiene interacción con teclado.</p>
        ) : (
          <>
            <p>Las teclas del componente. Para probarlas, haz clic en el lienzo y usa el teclado.</p>
            <TableScroll tabIndex={0} role="region" aria-label="Teclado del componente">
              <Table>
                <thead>
                  <tr>
                    <th scope="col">Tecla</th>
                    <th scope="col">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => (
                    <tr key={k.keys}>
                      <th scope="row"><code>{k.keys}</code></th>
                      <td>{k.action}{k.optional ? ' (Opcional en la APG)' : null}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableScroll>
          </>
        )}
      </Body>
    </AddonPanel>
  )
}

addons.register('ds/panels', () => {
  addons.add('ds/tokens', { type: types.PANEL, title: 'Tokens', render: ({ active }) => <TokensPanel active={!!active} /> })
  addons.add('ds/keyboard', { type: types.PANEL, title: 'Teclado', render: ({ active }) => <KeyboardPanel active={!!active} /> })
  addons.add('ds/speech', {
    type: types.PANEL,
    title: 'Lector de pantalla',
    render: ({ active }) => <SpeechPanel active={!!active} />,
  })
})
