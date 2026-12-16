// Regla de oxlint `ds/use-tokens`: en los style={{…}} de React no hay colores ni
// medidas a mano. Solo revisa el atributo style: los textos de las stories que
// muestran un valor (p. ej. '#E6002C') son contenido, no estilo.
import { findRawValue, HINT, LENGTH_UNITS, toKebab } from './raw-values.mjs'

/** Propiedades a las que React no añade «px» cuando reciben un número. */
const UNITLESS = new Set([
  'animationIterationCount', 'aspectRatio', 'borderImageOutset', 'borderImageSlice',
  'borderImageWidth', 'columnCount', 'columns', 'flex', 'flexGrow', 'flexShrink', 'order',
  'gridArea', 'gridRow', 'gridRowEnd', 'gridRowStart', 'gridColumn', 'gridColumnEnd',
  'gridColumnStart', 'fontWeight', 'lineClamp', 'lineHeight', 'opacity', 'orphans', 'scale',
  'tabSize', 'widows', 'zIndex', 'zoom', 'fillOpacity', 'floodOpacity', 'stopOpacity',
  'strokeMiterlimit', 'strokeOpacity',
])

const UNIT_AFTER_EXPRESSION_RE = new RegExp(`^(?:${LENGTH_UNITS.join('|')})(?![\\w-])`, 'i')

function unwrap(node) {
  while (node && (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression' || node.type === 'ParenthesizedExpression')) {
    node = node.expression
  }
  return node
}

function keyName(prop) {
  if (prop.computed) return null
  if (prop.key.type === 'Identifier') return prop.key.name
  if (prop.key.type === 'Literal' && typeof prop.key.value === 'string') return prop.key.value
  return null
}

function problemFor(name, valueNode) {
  const value = unwrap(valueNode)
  const cssName = name.startsWith('--') ? name : toKebab(name)

  const isNumber =
    (value.type === 'Literal' && typeof value.value === 'number') ||
    (value.type === 'UnaryExpression' && value.argument.type === 'Literal' && typeof value.argument.value === 'number')
  if (isNumber) {
    if (name.startsWith('--') || UNITLESS.has(name)) return null
    return `número a mano en ${cssName} (React lo convierte en px)`
  }

  if (value.type === 'Literal' && typeof value.value === 'string') {
    return findRawValue(cssName, value.value)
  }

  if (value.type === 'TemplateLiteral') {
    const quasis = value.quasis.map((q) => q.value.cooked ?? '')
    if (quasis.slice(1).some((q) => UNIT_AFTER_EXPRESSION_RE.test(q))) {
      return `medida a mano en ${cssName} (número + unidad)`
    }
    return findRawValue(cssName, quasis.join('var(--expr)'))
  }

  return null
}

const useTokens = {
  meta: {
    type: 'problem',
    docs: { description: 'Solo tokens en style={{}}: nada de colores ni medidas a mano.' },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (node.name.type !== 'JSXIdentifier' || node.name.name !== 'style') return
        if (!node.value || node.value.type !== 'JSXExpressionContainer') return
        const object = unwrap(node.value.expression)
        if (!object || object.type !== 'ObjectExpression') return
        for (const prop of object.properties) {
          if (prop.type !== 'Property') continue
          const name = keyName(prop)
          if (!name) continue
          const problem = problemFor(name, prop.value)
          if (problem) {
            context.report({ node: prop, message: `style.${name}: ${problem}. ${HINT}` })
          }
        }
      },
    }
  },
}

export default {
  meta: { name: 'ds' },
  rules: { 'use-tokens': useTokens },
}
