# Redacción de la ficha

Cómo se escriben los textos de la ficha y de las `description`. Los ejemplos son de las fichas reales.

## Idioma

- **Todos los títulos en castellano**: secciones (Variantes, Tamaños, Anatomía, Comportamiento, Estados, Uso, Accesibilidad y código), tarjetas (Nombre accesible, Teclado, Estados, Focus, Anuncios, Código), Haz y No hagas, subsecciones («Adultos y habitaciones», «Menores») y partes de la anatomía (Contenedor, Anillo de focus, Botón de cerrar). Se quedan en inglés solo los nombres que existen igual en Figma y en código: componentes (Trigger, Panel, Spin button), propiedades y sus valores (Label, Value, State, Enabled, Open) y teclas (Tab, Esc).
- **Todo lo demás en español**: descripciones, explicaciones, reglas y nombres de capa.
- **Los términos de interfaz van en inglés y en minúscula dentro del texto**, porque coinciden con los nombres de Figma y de código: button, focus, label, value, trigger, spin button, drawer, dialog, title, subtract, add, expanded, disclosure, touch target.
  - «Lleva el focus al button.»
  - «Buttons de 32 px dentro de un touch target de 44 × 44 px.»
- Los nombres de propiedades y estados se escriben tal cual están en Figma, con mayúscula: Variant, State, Label, Enabled, Hover, Open.
- Los tokens y estilos se citan con su nombre de Figma sin el prefijo `color/`: «Fondo bg/action», «Estilo body/md-strong», «2 px de border/focus».

## Tipografía del texto

- Comillas latinas «» para ejemplos de texto en pantalla y nombres accesibles: «Continuar», «Quitar adulto».
- Medidas con espacio y unidad: «48 px», «44 × 44 px» (signo ×, no x).
- Contrastes con dos decimales como máximo y «:1»: «4.77:1, 5.6:1 y 7.1:1».
- Teclas con su nombre en inglés: Tab, Shift + Tab, Enter or Space, Esc, Arrow Up / Down.
- Código entre `<>` tal cual: «Usa el elemento <button> nativo».
- Frases cortas y en presente, con tuteo para las instrucciones: «Si necesita contexto, amplíalo con texto oculto».

## Qué decir en cada sitio

- **Descripción de la cabecera**: una frase que diga para qué sirve, más una que diga cuándo no usarlo si se confunde con otro componente. «Lanza la acción principal de una vista: continuar, aplicar, ver disponibilidad. Si lleva a otra página, usa un enlace.»
- **Texto de Variantes**: cuántas variantes y estados tiene y la lista de propiedades, terminada en «Propiedades: A, B y C».
- **Leyenda de Anatomía**: qué es la parte, su medida o su token y **por qué** es así para la accesibilidad. «2 px de border/focus separados 2 px del button. Solo aparece cuando se llega con teclado y tiene 4.5:1 con el fondo blanco.»
- **Haz**: la regla en positivo, concreta. «Una sola acción principal por vista, con un verbo que diga lo que pasa al pulsar.»
- **No hagas**: el error y **a quién perjudica**. «No escribas el label en mayúsculas: se lee peor, sobre todo con dislexia o baja visión, y algunos lectores de pantalla la deletrean.»
- **Nombre accesible**: de dónde sale el nombre, con ejemplo, y qué hacer si falta contexto.
- **Teclado**: una fila por tecla, con la acción en una frase corta: «Lo activa.», «Cierra el drawer y devuelve el focus al button que lo abrió.»
- **Estados**: la lista de estados, los contrastes medidos y lo que pasa con el focus. Si hay un estado Disabled, di su limitación y la alternativa.
- **Código**: el HTML mínimo en una línea y una nota sobre por qué el elemento nativo y qué habría que programar sin él.

## Requisitos de accesibilidad

Antes de escribir Anatomía, Uso y Accesibilidad, lee la página «Brief y matriz de requisitos». Las barreras de la matriz que afectan al componente se convierten en reglas: un No hagas, una parte de la anatomía o una fila de teclado. Ejemplos de barreras del brief:

- el focus no entra en el drawer, o se escapa con Tab;
- al cerrar, el focus no vuelve al button que lo abrió;
- la opción seleccionada se distingue solo por color;
- el focus no es visible;
- la interfaz deja de funcionar al ampliar o en pantallas pequeñas.

## Contrastes

Calcula el contraste de cada texto e icono contra su fondo en todos los estados, con la fórmula de WCAG (luminancia relativa) y los valores de las variables. Escríbelos en Estados. Mínimos: 4.5:1 para el texto normal y 3:1 para el texto grande, los iconos, los bordes de controles y el anillo de focus. Si alguno no llega al mínimo, **dilo en el resumen**: no lo escondas.
