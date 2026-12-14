// Genera src/tokens/tokens.css a partir de src/tokens/tokens.json.
// Uso: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs'

const src = new URL('../src/tokens/tokens.json', import.meta.url)
const out = new URL('../src/tokens/tokens.css', import.meta.url)
const { collections } = JSON.parse(readFileSync(src, 'utf8'))

// Nombre de Figma -> variable CSS (sintaxis de código de Figma):
// "text/primary" en la colección "color" -> --color-text-primary
const cssName = (prefix, name) =>
  `--${[prefix, ...name.split('/')].filter(Boolean).join('-')}`

const byName = new Map()
for (const c of collections)
  for (const g of c.groups)
    for (const t of g.tokens) {
      if (byName.has(t.name)) throw new Error(`Token duplicado: ${t.name}`)
      byName.set(t.name, cssName(c.prefix, t.name))
    }

// "{neutral/900}" -> var(--color-neutral-900)
const resolve = (value) =>
  value.replace(/\{([^}]+)\}/g, (_, ref) => {
    if (!byName.has(ref)) throw new Error(`Referencia desconocida: {${ref}}`)
    return `var(${byName.get(ref)})`
  })

let css = `/* Archivo generado por scripts/build-tokens.mjs. No lo edites a mano:
   cambia src/tokens/tokens.json y ejecuta \`npm run tokens\`. */\n\n:root {\n`
for (const c of collections) {
  css += `\n  /* ${c.title}${c.status ? ` (${c.status})` : ''} */\n`
  for (const g of c.groups)
    for (const t of g.tokens)
      css += `  ${byName.get(t.name)}: ${resolve(t.value)};\n`
}
css += '}\n'

writeFileSync(out, css)
console.log(`tokens.css generado con ${byName.size} tokens`)
