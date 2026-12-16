// Regla de Stylelint `ds/use-tokens`: en el CSS no hay colores ni medidas a mano.
import stylelint from 'stylelint'
import { findRawValue, HINT } from './raw-values.mjs'

const ruleName = 'ds/use-tokens'

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (property, problem) => `${property}: ${problem}. ${HINT}`,
})

/** @type {import('stylelint').Rule} */
const rule = (enabled) => (root, result) => {
  if (!enabled) return
  root.walkDecls((decl) => {
    const problem = findRawValue(decl.prop, decl.value)
    if (!problem) return
    stylelint.utils.report({
      ruleName,
      result,
      node: decl,
      word: decl.value,
      message: messages.rejected(decl.prop, problem),
    })
  })
}

rule.ruleName = ruleName
rule.messages = messages

export default stylelint.createPlugin(ruleName, rule)
