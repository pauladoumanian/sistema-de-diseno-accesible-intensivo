// Regla «ds/a11y-contract»: todo componente llega a código con su contrato de
// accesibilidad (APG), sus stories y su documentación (ver la skill storybook-component).
//
// Para cada carpeta de src/components (salvo docs) comprueba que:
//   - existen <Nombre>.a11y.ts, <Nombre>.tsx, <Nombre>.stories.tsx, <Nombre>.mdx e index.ts;
//   - el contrato apunta a un patrón de la APG, o dice por qué no tiene (`pattern: null`
//     con `noPatternReason`);
//   - cada tecla del contrato (`story: '…'`) tiene su story exportada.
//
// Lee los ficheros como texto: el formato del contrato está en
// .claude/skills/storybook-component/references/apg.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const componentsDir = path.join(root, 'src/components')
const APG = 'https://www.w3.org/WAI/ARIA/apg/patterns/'

const problems = []
const report = (file, message) => problems.push(`${path.relative(root, file)}: ${message}`)

const dirs = existsSync(componentsDir)
  ? readdirSync(componentsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'docs')
      .map((d) => d.name)
  : []

for (const name of dirs) {
  const dir = path.join(componentsDir, name)
  const file = (suffix) => path.join(dir, `${name}${suffix}`)

  for (const suffix of ['.a11y.ts', '.tsx', '.stories.tsx', '.mdx']) {
    if (!existsSync(file(suffix))) report(file(suffix), 'falta este fichero.')
  }
  if (!existsSync(path.join(dir, 'index.ts'))) report(path.join(dir, 'index.ts'), 'falta este fichero.')

  if (!existsSync(file('.a11y.ts'))) continue
  const contract = readFileSync(file('.a11y.ts'), 'utf8')

  if (!/:\s*A11yContract\b/.test(contract)) {
    report(file('.a11y.ts'), 'el contrato no tiene el tipo A11yContract.')
  }

  const patternUrl = contract.match(/pattern:\s*\{[^}]*url:\s*['"`]([^'"`]+)['"`]/)?.[1]
  const noPattern = /pattern:\s*null/.test(contract)
  if (patternUrl) {
    if (!patternUrl.startsWith(APG)) {
      report(file('.a11y.ts'), `el patrón tiene que ser una página de la APG (${APG}<slug>/): ${patternUrl}`)
    }
  } else if (noPattern) {
    if (!/noPatternReason:\s*['"`]\S/.test(contract)) {
      report(file('.a11y.ts'), 'sin patrón APG (`pattern: null`) hay que explicar por qué en `noPatternReason`.')
    }
  } else {
    report(file('.a11y.ts'), 'falta `pattern`: la URL del patrón de la APG, o `null` con `noPatternReason`.')
  }

  if (!existsSync(file('.stories.tsx'))) continue
  const stories = readFileSync(file('.stories.tsx'), 'utf8')
  const exported = new Set([...stories.matchAll(/export\s+const\s+(\w+)/g)].map((m) => m[1]))
  for (const [, story] of contract.matchAll(/story:\s*['"`](\w+)['"`]/g)) {
    if (!exported.has(story)) {
      report(file('.stories.tsx'), `falta la story «${story}», que prueba una tecla del contrato.`)
    }
  }
}

if (problems.length > 0) {
  console.error(
    'Regla ds/a11y-contract: cada componente necesita su contrato APG, sus stories y su documentación.\n' +
      'Ver .claude/skills/storybook-component/SKILL.md.\n\n' +
      problems.map((p) => `  ✖ ${p}`).join('\n'),
  )
  process.exit(1)
}

console.log(`Regla ds/a11y-contract: ${dirs.length} componente(s) revisado(s), sin problemas.`)
