import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    // Fundamentos: rutas desde src/, así los títulos y los ids no cambian.
    {
      "directory": "../src",
      "files": "foundations/**/*.@(mdx|stories.@(js|jsx|mjs|ts|tsx))"
    },
    // Cada componente sale en la barra lateral como «Componentes/<Nombre>».
    {
      "directory": "../src/components",
      "titlePrefix": "Componentes",
      "files": "**/*.@(mdx|stories.@(js|jsx|mjs|ts|tsx))"
    }
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Fuerza :hover, :active y :focus-visible para enseñar los estados de Figma en las stories.
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/react-vite",
  // public/ aporta el favicon; static/ las dos fuentes Roboto de la interfaz de Storybook.
  "staticDirs": ["../public", "./static"],
  "core": {
    // Sin avisos de novedades de Storybook.
    "disableWhatsNewNotifications": true
  },
  "features": {
    // Sin la guía de inicio («Get started») en la barra lateral ni en el menú.
    "sidebarOnboardingChecklist": false,
    "menuOnboardingChecklist": false
  }
});
