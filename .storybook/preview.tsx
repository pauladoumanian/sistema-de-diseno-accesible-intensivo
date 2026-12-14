import { definePreview } from '@storybook/react-vite'
import { create } from 'storybook/theming';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/600.css';
import '../src/tokens/tokens.css';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';

// La documentación de Storybook usa Roboto, igual que los estilos «doc/*» de Figma.
// Los componentes del sistema usarán su propia tipografía (Open Sans) a través de los tokens.
const docsTheme = create({
  base: 'light',
  fontBase: '"Roboto", sans-serif',
});

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    options: {
      // Orden de la barra lateral: primero los fundamentos, después los componentes.
      storySort: { order: ['Fundamentos', 'Componentes', '*'] },
    },
    docs: {
      theme: docsTheme,
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
});
