// Aspecto de la interfaz de Storybook (barra lateral, barra de herramientas…).
// Esta parte no puede leer las variables CSS, así que los valores se toman de
// tokens.json: nada escrito a mano (ver AGENTS.md).
import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import { findToken, resolveValue } from '../src/foundations/components/tokens';
import './ds-panels/manager';

const token = (name: string) => resolveValue(findToken(name));
const px = (name: string) => parseFloat(token(name));

const theme = create({
  base: 'light',

  // El logo de Figma (Header) y el nombre del sistema. Storybook admite HTML aquí; con `brandImage` solo
  // saldría el logo. Los estilos están en manager-head.html.
  brandTitle:
    '<span class="ds-brand"><img class="ds-brand__logo" src="./escapalia.svg" alt="Escapalia" /><span class="ds-brand__name">Sistema de Diseño Accesible</span></span>',
  brandUrl: './',
  brandTarget: '_self',

  colorPrimary: token('bg/brand'),
  colorSecondary: token('border/focus'),

  appBg: token('bg/page'),
  appContentBg: token('bg/surface'),
  appPreviewBg: token('bg/surface'),
  appBorderColor: token('border/default'),
  appBorderRadius: px('radius/8'),

  fontBase: '"Roboto", sans-serif',
  fontCode: 'ui-monospace, Menlo, monospace',

  textColor: token('text/primary'),
  textInverseColor: token('text/inverse'),
  textMutedColor: token('text/secondary'),

  barTextColor: token('text/secondary'),
  barHoverColor: token('text/link'),
  barSelectedColor: token('text/link'),
  barBg: token('bg/surface'),

  buttonBg: token('bg/surface'),
  buttonBorder: token('border/strong'),
  booleanBg: token('bg/subtle'),
  booleanSelectedBg: token('bg/surface'),

  inputBg: token('bg/surface'),
  inputBorder: token('border/strong'),
  inputTextColor: token('text/primary'),
  inputBorderRadius: px('radius/4'),
});

addons.setConfig({
  theme,
  layoutCustomisations: {
    // En las páginas Docs no hay nada que medir ni un fondo que cambiar: se leen sin barra de herramientas.
    showToolbar: (state, defaultValue) => (state.viewMode === 'docs' ? false : defaultValue),
  },
});
