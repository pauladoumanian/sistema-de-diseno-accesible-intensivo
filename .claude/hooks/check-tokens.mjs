// Hook PostToolUse de Claude Code: tras cada Edit/Write pasa la regla de tokens
// al fichero editado. Si encuentra colores o medidas a mano sale con código 2 y
// Claude recibe el error para corregirlo en ese momento.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
const file = input.tool_input?.file_path
if (!file) process.exit(0)

// La raíz es el package.json más cercano al fichero, no CLAUDE_PROJECT_DIR: en un
// worktree (.claude/worktrees/…) el fichero pertenece a su propia copia del proyecto,
// con su propia configuración de lint.
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd()
const findRoot = (dir) => {
  if (existsSync(path.join(dir, 'package.json'))) return dir
  const parent = path.dirname(dir)
  return parent === dir ? projectDir : findRoot(parent)
}
const root = findRoot(path.dirname(file))
const rel = path.relative(root, file)
if (rel.startsWith('..') || rel.includes('node_modules')) process.exit(0)

const ext = path.extname(file).toLowerCase()
const bin = (name) => path.join(root, 'node_modules', '.bin', name)
let command
if (ext === '.css') command = [bin('stylelint'), [file]]
else if (['.tsx', '.jsx', '.ts', '.js', '.mjs'].includes(ext)) command = [bin('oxlint'), [file]]
else process.exit(0)

try {
  execFileSync(command[0], command[1], { cwd: root, stdio: 'pipe', encoding: 'utf8' })
} catch (error) {
  if (error.code === 'ENOENT') process.exit(0) // sin dependencias instaladas: no bloquea
  const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.trim()
  process.stderr.write(
    `Regla de tokens: ${rel} tiene valores escritos a mano. Corrígelo antes de seguir.\n\n${output}\n`,
  )
  process.exit(2)
}
