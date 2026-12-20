// Solo tokens: nada de colores ni medidas a mano (ver AGENTS.md).
// El único sitio donde los valores van escritos es src/tokens/tokens.css, que se genera.
export default {
  plugins: ['./scripts/lint/stylelint-plugin-tokens.mjs'],
  ignoreFiles: ['src/tokens/tokens.css', 'src/components/docs/doc-tokens.css', 'dist/**', 'storybook-static/**', 'node_modules/**'],
  rules: {
    'ds/use-tokens': true,
  },
}
