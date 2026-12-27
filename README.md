# Sistema de Diseño Accesible Intensivo

Librería de componentes en React con Storybook, construida durante el curso intensivo de diseño accesible de weAAAre.

**Figma es la fuente de verdad.** Los tokens y componentes usan los mismos nombres que en Figma. Las reglas de trabajo están en [AGENTS.md](AGENTS.md).

**Storybook publicado:** https://sistema-de-diseno-accesible-intensi-tawny.vercel.app

Se vuelve a publicar solo en Vercel cada vez que se suben cambios a `main`.

## Requisitos

- Node.js 20 o superior

## Empezar

```bash
npm install
npm run storybook
```

Storybook se abre en http://localhost:6006. La sección **Fundamentos**, con una página por cada frame de la página «Foundations» de Figma, documenta los colores, el contraste, la tipografía y las medidas del sistema.

## Tokens

- Se definen en `src/tokens/tokens.json`, con los nombres de Figma.
- `npm run tokens` genera `src/tokens/tokens.css` (se ejecuta solo al arrancar Storybook o la app).
- En los componentes solo se usan tokens: nada de colores ni medidas escritas a mano.

## Estado

- Color (primitivos y semánticos): igual que en Figma.
- Tipografía (primitivos y estilos por rol): igual que en Figma.
- Espaciado: igual que en Figma (colección «Espaciado»).
- Radios y grosores de borde: igual que en Figma (colección «Radios y bordes»).
- Componentes: ninguno todavía. Se crean con la skill `/storybook-component` (ver [AGENTS.md](AGENTS.md)).

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run storybook` | Arranca Storybook |
| `npm run build-storybook` | Genera Storybook estático |
| `npm run tokens` | Genera el CSS de los tokens |
| `npm run lint` | Comprueba tokens, CSS y contratos de accesibilidad |
| `npx vitest run --project=storybook` | Ejecuta los tests de las stories, con axe |
| `npm run dev` | Arranca la app de Vite |
| `npm run build` | Compila la app |
