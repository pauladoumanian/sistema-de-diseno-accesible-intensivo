// Lado de la story de los paneles «Tokens» y «Lector de pantalla» (ver manager.tsx).
// Lee la story que se está viendo y manda los datos al panel por el canal de Storybook.
import { addons } from 'storybook/preview-api'
import { virtual } from '@guidepup/virtual-screen-reader'
import { collections, cssVar } from '../../src/foundations/components/tokens'

const channel = addons.getChannel()
const getRoot = () => document.getElementById('storybook-root')

// --- Tokens que consume el componente ---

export type TokenUse = { variable: string; figma?: string; value: string; properties: string[] }

const figmaNames = new Map<string, string>()
for (const c of collections) for (const g of c.groups) for (const t of g.tokens) figmaNames.set(cssVar(t.name), t.name)

/** Quita las pseudoclases y pseudoelementos para que `.btn:hover` cuente aunque no esté en Hover. */
const withoutPseudo = (selector: string) => selector.replace(/::?[\w-]+(\([^)]*\))?/g, '')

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

// Algunas stories enseñan otros componentes de apoyo (el Button que abre el Drawer). Con
// `parameters.tokens.scope` (p. ej. '.drawer') solo cuentan las reglas CSS de ese componente.
let scope: string | undefined
channel.on('storyPrepared', ({ parameters }: { parameters?: { tokens?: { scope?: string } } }) => {
  scope = parameters?.tokens?.scope
})

const collectTokens = (): TokenUse[] => {
  const root = getRoot()
  if (!root) return []
  const nodes = [root, ...Array.from(root.querySelectorAll('*'))]
  const used = new Map<string, Set<string>>()
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSStyleRule[]
    try {
      rules = rulesOf(sheet.cssRules)
    } catch {
      continue
    }
    for (const rule of rules) {
      if (scope && !rule.selectorText.includes(scope)) continue
      const selector = rule.selectorText
        .split(',')
        .map((s) => withoutPseudo(s.trim()))
        .filter(Boolean)
        .join(',')
      if (!selector || selector.includes(':root') || !nodes.some((n) => { try { return n.matches(selector) } catch { return false } })) continue
      for (const [, property, value] of rule.style.cssText.matchAll(/([\w-]+):\s*([^;]+);/g)) {
        for (const [, variable] of value.matchAll(/var\((--[\w-]+)/g)) {
          if (!used.has(variable)) used.set(variable, new Set())
          used.get(variable)?.add(property)
        }
      }
    }
  }
  const computed = getComputedStyle(root)
  return [...used].map(([variable, properties]) => ({
    variable,
    figma: figmaNames.get(variable),
    value: computed.getPropertyValue(variable).trim(),
    properties: [...properties],
  }))
}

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

const sendTokens = () => channel.emit('ds/tokens', collectTokens())

channel.on('storyRendered', () => setTimeout(sendTokens, 50))
channel.on('ds/tokens/request', sendTokens)
channel.on('ds/speech/walk', async () => channel.emit('ds/speech/walked', await fullWalk()))
channel.on('ds/speech/run', async (plan: SpeechPlan) => channel.emit('ds/speech/ran', await runPlan(plan)))
