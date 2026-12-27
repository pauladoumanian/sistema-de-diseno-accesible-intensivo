import { definePreview } from '@storybook/react-vite'
import { create } from 'storybook/theming';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/600.css';
import '../src/tokens/tokens.css';
import '../src/components/docs/doc-tokens.css';
import '../src/components/docs/page.css';
import './ds-panels/preview';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import addonPseudoStates from 'storybook-addon-pseudo-states';

// La documentación de Storybook usa Roboto, igual que los estilos «doc/*» de Figma.
// Los componentes del sistema usarán su propia tipografía (Open Sans) a través de los tokens.
const docsTheme = create({
  base: 'light',
  fontBase: '"Roboto", sans-serif',
});

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonPseudoStates()],
  parameters: {
    // Un fallo de accesibilidad (axe) hace fallar el test de la story, no solo avisa.
    // Si una story necesita una excepción, se desactiva la regla concreta en esa story
    // y se explica por qué; nunca se pone `test: 'todo'` o `'off'` para todo el componente.
    a11y: {
      test: 'error',
    },
    docs: {
      theme: docsTheme,
      // Índice lateral de cada página Docs, con sus apartados y subapartados.
      toc: { title: 'En esta página', headingSelector: 'h2, h3' },
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
