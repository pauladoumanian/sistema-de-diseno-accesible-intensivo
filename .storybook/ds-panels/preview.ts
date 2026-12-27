// Lado de la story de los paneles «Tokens» y «Lector de pantalla» (ver manager.tsx).
// Lee la story que se está viendo y manda los datos al panel por el canal de Storybook.
import { addons } from 'storybook/preview-api'
import { virtual } from '@guidepup/virtual-screen-reader'
import { collectTokens, type TokensParameter } from './token-uses'

const channel = addons.getChannel()
const getRoot = () => document.getElementById('storybook-root')

// --- Tokens que usa el componente (ver token-uses.ts) ---

let tokensConfig: TokensParameter | undefined
channel.on('storyPrepared', ({ parameters }: { parameters?: { tokens?: TokensParameter } }) => {
  tokensConfig = parameters?.tokens
})

// --- Lector de pantalla (lector virtual de Guidepup) ---

export type SpeechStep = { label: string; phrase: string }
type Command = 'start' | 'next' | 'act'
export type SpeechPlan = { steps: { label: string; command: Command }[] }

/** Recorrido completo: todo el lienzo de principio a fin, como con las flechas del lector. */
const fullWalk = async (): Promise<SpeechStep[]> => {
  const root = getRoot()
  if (!root) return []
  // El lector empieza en el elemento con el foco: se quita para que parta del principio del lienzo.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  await virtual.start({ container: root })
  try {
    // Para en «end of document» o cuando el lector da la vuelta al lienzo y vuelve al primer elemento
    // (con un contenedor, el lector no termina: recorre los mismos elementos una y otra vez).
    const first = virtual.activeNode
    const phrases: string[] = [await virtual.lastSpokenPhrase()]
    for (let i = 0; i < 200 && phrases[phrases.length - 1] !== 'end of document'; i++) {
      await virtual.next()
      if (virtual.activeNode === first || virtual.activeNode === null) break
      phrases.push(await virtual.lastSpokenPhrase())
    }
    const log = phrases
    return log.filter(Boolean).map((phrase, i) => ({ label: i === 0 ? 'Inicio' : 'Siguiente', phrase }))
  } finally {
    await virtual.stop()
  }
}

/** Prueba de la historia: los pasos que declara la story, con lo que anuncia el lector en cada uno. */
const runPlan = async (plan: SpeechPlan): Promise<SpeechStep[]> => {
  const root = getRoot()
  if (!root) return []
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  await virtual.start({ container: root })
  try {
    const out: SpeechStep[] = []
    for (const step of plan.steps) {
      if (step.command === 'next') await virtual.next()
      else if (step.command === 'act') await virtual.act()
      out.push({ label: step.label, phrase: (await virtual.lastSpokenPhrase()) || '' })
    }
    return out
  } finally {
    await virtual.stop()
  }
}

const sendTokens = () => {
  const root = getRoot()
  channel.emit('ds/tokens', root ? collectTokens(root, tokensConfig) : { shown: [], sections: [] })
}

// Algunas variantes cambian al usar el componente, sin tocar los controles (abrir el panel del
// Occupancy selector): la tabla se actualiza también entonces.
let pending: ReturnType<typeof setTimeout> | undefined
const observer = new MutationObserver(() => {
  clearTimeout(pending)
  pending = setTimeout(sendTokens, 100)
})
const observeStory = () => {
  const root = getRoot()
  if (root) observer.observe(root, { subtree: true, childList: true, attributeFilter: ['class', 'aria-expanded'] })
}

channel.on('storyRendered', () => {
  observeStory()
  setTimeout(sendTokens, 50)
})
channel.on('ds/tokens/request', sendTokens)
channel.on('ds/speech/walk', async () => channel.emit('ds/speech/walked', await fullWalk()))
channel.on('ds/speech/run', async (plan: SpeechPlan) => channel.emit('ds/speech/ran', await runPlan(plan)))
