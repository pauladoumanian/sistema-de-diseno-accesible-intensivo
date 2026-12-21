# Checklist final

Pasa esta lista antes de dar el componente por terminado. Una lectura con `use_figma` y una captura de la ficha y otra de los maestros suelen bastar.

## Maestros

- [ ] Cada pieza es un `COMPONENT_SET` (o un `COMPONENT` suelto si no tiene variantes), con nombre en inglés y en Sentence case.
- [ ] Ninguna propiedad se llama `Property 1` ni tiene nombre por defecto, y ninguna capa se llama `Frame N` o `Rectangle`.
- [ ] Las propiedades y los valores siguen [maestro.md](maestro.md#nombres), y los textos y partes opcionales están expuestos como propiedades.
- [ ] Todos los sets y componentes sueltos tienen `description`.
- [ ] Fills y strokes enlazados a «Color» (ningún color suelto ni primitivo).
- [ ] Los textos usan estilos de producto (no `doc/*`).
- [ ] Paddings e `itemSpacing` enlazados a `space/*`, también los ceros (salvo el marco del component set).
- [ ] Radios enlazados a `radius/*` (pills y círculos a `radius/full`) y grosores de borde a `border-width/*`; lo que no está en la escala, avisado.
- [ ] El estado Focus tiene el anillo estándar y sus effects enlazados.
- [ ] Touch target ≥ 44 × 44 px.
- [ ] Las piezas que ya existían se usan como instancias, no se han redibujado.
- [ ] Los maestros están en `ficha.x + 1700`, sin solaparse con nada.

## Ficha

- [ ] El nombre es el del componente, mide 1600 de ancho, está en `y = 0` y no se solapa con otra columna.
- [ ] Secciones en orden: Cabecera, Variantes, (subsecciones), Anatomía, (Comportamiento), Uso, Accesibilidad y código. Todos los títulos en castellano.
- [ ] No queda ningún texto ni instancia del Button (salvo que el componente use Button de verdad).
- [ ] La matriz cubre todas las combinaciones de variante y estado, con una instancia por celda.
- [ ] Los números de la anatomía coinciden entre `Lienzo` y `Leyenda`, y las líneas no se cruzan ni tapan la instancia.
- [ ] Haz y No hagas tienen escenario con instancias, y No hagas muestra el error.
- [ ] Teclado incluye todas las teclas que usa el componente.
- [ ] Estados incluye contrastes calculados y ninguno está por debajo del mínimo sin avisar.
- [ ] Código tiene el HTML mínimo y la nota sobre el elemento nativo.
- [ ] Paddings y gaps enlazados a `space/*` según la tabla de [ficha.md](ficha.md#espaciado).
- [ ] El badge `Estado` sigue oculto.
- [ ] No queda ningún `placeholder = true`.
- [ ] En la captura no hay texto cortado, solapado ni con ancho casi cero.

## Lectura de comprobación

Un script de solo lectura que recorra la ficha y los maestros (sin entrar en instancias) y devuelva solo los problemas:

- nodos con fills o strokes `SOLID` visibles sin `boundVariables.fills/strokes`;
- textos sin `textStyleId`;
- frames con auto layout cuyo padding o `itemSpacing` ≠ 0 no está enlazado (excepto el marco del component set);
- componentes o sets con `description` vacía;
- propiedades llamadas `Property N`.

Devuelve una lista de `{id, name, problema}`, recortada a 50 elementos. Si sale vacía, está bien.

## Resumen para Paula

- Enlace a la ficha.
- Piezas creadas, con sus propiedades.
- Decisiones tomadas: nombres, estados, partes de la anatomía.
- Avisos: valores fuera de la escala, radios a mano, contrastes justos, tokens que faltaban.
- Siguiente paso: pasar a código y Storybook.
