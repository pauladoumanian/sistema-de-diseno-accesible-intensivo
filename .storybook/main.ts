import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  "stories": [
    // Fundamentos: rutas desde src/. Cada página fija su título y su id en <Meta>.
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
  // Orden de la barra lateral: primero la portada, luego los fundamentos, en el orden de los frames de la página
  // «Foundations» de Figma, y después los componentes. Desde Storybook 11 va aquí, no en preview.tsx.
  "storySorts": [
    {
      "order": [
        "Inicio",
        "Fundamentos",
        [
          "Introducción",
          "Color · Primitivos",
          "Color · Semánticos",
          "Color · Accesibilidad",
          "Tipografía · Primitivos",
          "Tipografía · Semánticos",
          "Radios y bordes",
          "Espaciado",
          "Tamaños",
          "Movimiento"
        ],
        "Componentes",
        "*"
      ]
    }
  ],
  "addons": [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    // Fuerza :hover, :active y :focus-visible para enseñar los estados de Figma en las stories.
    "storybook-addon-pseudo-states"
  ],
  "framework": "@storybook/react-vite",
  // public/ aporta el favicon y el logo; static/ las dos fuentes Roboto de la interfaz de Storybook.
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
