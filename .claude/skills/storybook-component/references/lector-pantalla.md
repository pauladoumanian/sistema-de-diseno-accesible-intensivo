# Pruebas de lector de pantalla

La APG avisa de que probar con productos de apoyo es imprescindible antes de usar sus patrones en producción, y de que no dice qué ejemplos funcionan en móvil o con pantalla táctil ([Read Me First](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)). Por eso cada componente lleva un **plan de pruebas**, escrito con el contrato y antes que el código, con dos partes:

| Parte | Dónde vive | Quién la ejecuta |
|---|---|---|
| Automática, con el lector virtual de Guidepup | Story oculta `ScreenReader` | El CI, en cada PR |
| Manual, con lectores reales | `manualChecks` del contrato | Una persona |

La automática no sustituye a la manual: comprueba lo que el código expone, no lo que dice cada lector.

## 1. Saca las pruebas de la APG

Con la página del patrón y su ejemplo más cercano abiertos:

1. **WAI-ARIA Roles, States, and Properties**: cada rol, nombre, estado, valor y descripción que tiene que llegar a quien escucha es una comprobación.
2. **Keyboard Interaction**: cada tecla que cambia algo es una prueba: qué se anuncia después de pulsarla.
3. **About This Pattern**: cada aviso sobre lectores o pantallas táctiles es una prueba manual.
4. **Assistive Technology Support**, en la página del ejemplo: resultados de [ARIA-AT](https://github.com/w3c/aria-at) por lector y navegador. No todos los ejemplos la tienen. La tabla se carga en un iframe (`https://aria-at.w3.org/embed/reports/apg/<ejemplo>`) y WebFetch no la ve: ábrela con el navegador. Donde el soporte no llegue al 100 %, añade una prueba manual con esa combinación. Si no hay tabla o no carga, dilo en el resumen; no te inventes los datos.

Cada prueba sigue el formato de ARIA-AT: **punto de partida**, **modo** (lectura o foco), **orden** y **qué se tiene que anunciar**, con una prioridad de la APG ([cómo se leen las tablas](https://www.w3.org/WAI/ARIA/apg/about/at-support-tables/)):

- **Imprescindible** (*must-have*): sin ello la persona no puede usar el componente. Nombre, rol, estado, valor, errores.
- **Recomendable** (*should-have*): sin ello le cuesta más. Posición («1 de 3»), número de opciones, nombre del grupo.

### Qué hay que cubrir

Elige las filas que apliquen; las que no, no se ponen.

| Situación | Qué se comprueba |
|---|---|
| Llegar al componente, leyendo y con Tab | Nombre, rol, estado, valor y descripción, una sola vez y en ese idioma |
| Cambiar un estado o un valor | Se anuncia el nuevo («expandido», «3 adultos»), sin repetir toda la frase del componente si no hace falta |
| Mover el focus (abrir, cerrar, borrar) | Se anuncia el elemento que lo recibe; nunca queda en silencio ni vuelve al principio de la página |
| Avisos sin mover el focus (`role="status"`, `role="alert"`) | Se oyen una vez, también si el mismo aviso se repite |
| Error | Se oye que el campo no es válido y el texto del error |
| Disabled | Se encuentra leyendo y se anuncia como no disponible |
| Modal | Se anuncian el rol y el título, y no se puede leer lo de detrás |
| Decoración (iconos, chevrons) | No se anuncia |
| Orden de lectura | Coincide con el visual y no hay textos sueltos ni duplicados |
| Móvil táctil | Todo se alcanza deslizando y se activa con doble toque; los valores se pueden cambiar sin teclado |

Un componente no interactivo solo necesita las filas de llegar leyendo, decoración y orden de lectura.

## 2. Parte automática: la story `ScreenReader`

Una story oculta que recorre el componente con el lector virtual y comprueba las pruebas **imprescindibles** que se puedan automatizar:

```tsx
import { expect, waitFor } from 'storybook/test'
import { virtual } from '@guidepup/virtual-screen-reader'

// Lo que anuncia un lector de pantalla (lector virtual). No sustituye a los manualChecks del contrato.
export const ScreenReader = meta.story({
  tags: ['!dev'],
  play: async ({ canvasElement }) => {
    await virtual.start({ container: canvasElement })
    try {
      // Llegar: nombre, rol y estado.
      await expect(await virtual.lastSpokenPhrase()).toBe('button, Viajeros 2 personas, 1 habitación, not expanded')

      // Abrir y entrar en el panel.
      await virtual.act()
      await virtual.press('Tab')
      await expect(await virtual.lastSpokenPhrase()).toContain('spinbutton, Adultos')

      // Cambiar el valor: se anuncia sin mover el focus.
      await virtual.clearSpokenPhraseLog()
      await virtual.press('ArrowUp')
      await waitFor(async () => expect((await virtual.spokenPhraseLog()).join('\n')).toContain('3 adultos'))
    } finally {
      await virtual.stop() // Siempre: si no, el lector sigue activo en la siguiente story.
    }
  },
})
```

- **Va al final del fichero de stories.** El lector virtual instala su propio `user-event` en la página y `stop()` no lo quita: después, los tests que escriben en un campo con el `userEvent` de Storybook fallan.
- `next()` y `previous()` leen; `press('Tab')` y `press('ArrowUp')` pulsan teclas; `act()` activa. `lastSpokenPhrase()` es lo último que se ha dicho y `spokenPhraseLog()`, todo.
- Los roles y estados salen en inglés (`button`, `not expanded`, `disabled`) y los avisos, con su prioridad delante (`polite: 3 adultos`).
- Comprueba frases enteras con `toBe` al llegar a un elemento, así salta cualquier texto de más. Usa `toContain` cuando la frase incluya cosas que no se están probando.
- Si hay avisos, vacía el registro con `clearSpokenPhraseLog()` antes de la acción y espera con `waitFor`.
- Las frases esperadas salen del contrato. Si una no coincide, primero mira si falla el componente: **nunca copies lo que diga el lector virtual solo para que el test pase.**
- Los `screenReader.steps` de `Teclado` siguen: son la demostración del panel, no comprueban nada.

**Lo que el lector virtual no ve** y tiene que ir siempre a `manualChecks`:

- lo que hace inerte un `<dialog>` abierto con `showModal()`: lee la página de detrás aunque un lector real no llegue a ella;
- el modo lectura y el modo foco, y cuándo cambia de uno a otro;
- las diferencias entre lectores y navegadores, los gestos táctiles, el idioma y la pronunciación;
- el selector nativo de un `<select>`, que lo pinta el sistema.

## 3. Parte manual: `manualChecks` del contrato

### Con qué se prueba

La APG pide probar las combinaciones de quienes usan el producto. Mientras no haya datos propios, estas, elegidas con la [encuesta 11 de WebAIM](https://webaim.org/projects/screenreadersurvey11/) (2026):

| Combinación | Cuándo |
|---|---|
| NVDA + Chrome (Windows) | Siempre. NVDA es gratis y la segunda combinación más usada (17,3 %) |
| VoiceOver + Safari (macOS) | Siempre |
| VoiceOver + Safari (iOS) | Siempre que sea interactivo |
| TalkBack + Chrome (Android) | Siempre que sea interactivo |
| JAWS + Chrome (Windows) | Si hay licencia: es la más usada (31,2 %). Si no, se apunta como no probada |

VoiceOver en macOS se prueba en Safari, no en Chrome, y con «Pulsar Tabulador para resaltar cada elemento de una página web» activado en los ajustes de Safari ([WebAIM](https://webaim.org/articles/voiceover/)).

### Cómo se escribe cada prueba

Una prueba por línea, para poder marcarla:

```ts
manualChecks: [
  'Imprescindible · NVDA + Chrome, modo foco · Con el focus antes del trigger, Tab: se anuncia «Viajeros 2 personas, 1 habitación», botón, contraído.',
  'Imprescindible · VoiceOver + Safari (iOS) · Con el panel abierto, doble toque en «Añadir adulto»: se anuncia «3 adultos» y el cursor no se mueve.',
  'Recomendable · VoiceOver + Safari (macOS) · Al entrar en el panel: se anuncia el grupo «Viajeros».',
  'Con zoom al 200 % y al 400 % el panel no se corta y no hay scroll horizontal.',
]
```

- Si el resultado esperado es el mismo en varias combinaciones, van juntas en una línea: «NVDA + Chrome y VoiceOver + Safari (macOS)».
- Describe **qué información** tiene que llegar, no la frase exacta: cada lector la dice con otras palabras y en otro orden, y es correcto. Entre «» solo van los textos del componente.
- Con NVDA y JAWS prueba también en modo lectura (flechas), no solo con Tab: así se leen textos, mensajes y controles desactivados.
- Las demás pruebas manuales (zoom, `forced-colors`, táctil) siguen en la misma lista, detrás.

### Órdenes

| | NVDA | VoiceOver (macOS) | VoiceOver (iOS) | TalkBack |
|---|---|---|---|---|
| Encender y apagar | Ctrl + Alt + N / NVDA + Q | Cmd + F5 | Ajustes › Accesibilidad › VoiceOver | Ajustes › Accesibilidad › TalkBack |
| Siguiente y anterior | Arrow Down / Arrow Up | VO + Arrow Right / Arrow Left | Deslizar a la derecha / izquierda | Deslizar a la derecha / izquierda |
| Activar | Enter o Space | VO + Space | Doble toque | Doble toque |
| Cambiar un valor ajustable | Arrow Up / Arrow Down, en modo foco | Arrow Up / Arrow Down | Deslizar arriba / abajo | Deslizar arriba / abajo |
| Lista de elementos | NVDA + F7 | VO + U (rotor) | Rotor: girar dos dedos | Controles de lectura |
| Cambiar entre lectura y foco | NVDA + Space | — | — | — |

NVDA es Insert (o Bloq Mayús) y VO, Ctrl + Option. En NVDA, Herramientas › Visor de voz enseña por escrito lo que dice: sirve para copiar el resultado.

### Cómo se apunta el resultado

Se prueba en el Storybook de la versión de prueba de Vercel, en `Teclado` o en la story de la variante. **Claude no da por hecha ninguna prueba con un lector real**: en la PR deja esta tabla con todo en «Pendiente», y la rellena quien prueba.

```md
| Prueba | Lector y navegador (versiones) | Resultado | Qué se ha oído |
|---|---|---|---|
| Tab hasta el trigger | NVDA + Chrome | Pendiente | |
```

Resultado: **Pasa**, **Falla**, **Pendiente** o **No probada** (con el motivo).

### Si algo falla

1. Mira si el código cumple el contrato y la APG. Si no, se arregla y, si se puede, se añade a `ScreenReader`.
2. Si el código está bien, mira la tabla de soporte de la APG: puede ser un fallo del lector. La APG recomienda **no programar para esquivar un fallo concreto de un lector**, y sí elegir un diseño que no dependa de lo que falla (HTML nativo, texto visible).
3. Un fallo imprescindible bloquea la entrega: pregunta a Paula. Uno recomendable se apunta en la PR.
