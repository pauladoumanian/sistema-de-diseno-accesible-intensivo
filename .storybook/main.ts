import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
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
