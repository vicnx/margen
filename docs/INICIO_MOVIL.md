# Inicio de MARGEN · Revisión de diseño móvil

18 de diciembre de 2026 · Comparación con la versión publicada `424c951`. Los cambios de esta revisión están en local. [Pruebas y límites de la evaluación](RELEASE_READINESS.md).

## Qué debería poder hacer alguien en diez segundos

1. Identificar la categoría y el periodo de la cifra principal.
2. Leer el margen disponible o el exceso y detectar si toca revisar algo.
3. Registrar un gasto o una unidad y comprobar el resultado sin perder la posición.

La prioridad es el uso breve y repetido desde el icono del teléfono. Se mantienen los cuatro destinos, el orden alfabético y el registro en la tarjeta. Una suma global de euros, cantidades y periodos incompatibles sería engañosa. Para resumir el estado de la lista se cuentan categorías.

## Auditoría y decisiones

| Observación en la versión anterior | Cambio en esta revisión | Riesgo o comprobación |
|---|---|---|
| Una franja fija de marca precedía a Inicio y la fecha. | Cabecera única en móvil con marca, fecha y acceso a Me deben. La pestaña seleccionada identifica Inicio. | La cabecera se desplaza con la lista. Para cambiar el filtro hay que volver arriba. |
| Con seis categorías, llegar a Me deben exigía pasar por todas. | Enlace con icono y texto en la cabecera. | En pantallas estrechas se oculta solo el icono. |
| Con 390 × 844 px se veían dos de las seis tarjetas completas. | Caben tres con la misma muestra. Las acciones pasan al lado derecho si la tarjeta tiene espacio. | El resultado cambia con nombres, unidades, tamaño del texto y área segura. |
| Para convertir el porcentaje en dinero disponible había que calcularlo o tocar la mascota. | Texto junto al porcentaje y la barra. El detalle conserva la cifra del límite y la mascota sigue ofreciendo contexto. | Verificar si los usuarios distinguen el gasto del margen restante sin instrucciones. |
| Las categorías cercanas al límite podían quedar al final. | Con dos o más categorías hay dos filtros con recuento. Avisos reúne las que llegan al 80 % o lo superan. | La selección es temporal. Se conserva el orden para que las tarjetas no salten al registrar. |
| El nombre de la categoría no sugería que se podía abrir. | Flecha junto al nombre. El enlace ocupa la tarjeta y las acciones propias quedan por encima. | Verificar con VoiceOver y con el pulgar izquierdo. |
| Todos los botones de registro compartían espacio con el contenido de lectura. | Acción principal destacada, Otra cantidad secundaria y Deshacer junto a la confirmación. | Comprobar el alcance con una mano y el teclado real antes de adoptar un panel inferior. |
| La barra inferior diferenciaba la selección sobre todo por el color. | Fondo, peso del texto y estado accesible. Los nombres se conservan al ampliar texto. | Las dos filas con texto muy grande reducen el área útil. |
| La primera visita ofrecía un enlace pequeño y dejaba mucha superficie vacía. | Ejemplos y dos acciones para empezar en euros o unidades. Tras guardar la primera categoría se vuelve a Inicio. | La creación sigue en Categorías. No se crean datos de ejemplo. |

## Referencias consultadas

- [Apple Design Awards 2026, interacción](https://developer.apple.com/design/awards/). Moonlitt destaca por su presentación de información y facilidad de entrada. En MARGEN se aplica a la primera visita y a mostrar solo los datos útiles para registrar.
- [Fitness para iPhone](https://support.apple.com/guide/iphone/get-started-with-fitness-ipha5dddb411/27/ios/27). El resumen configurable respalda mantener Hoy opcional y las tendencias dentro del detalle.
- [Barras de progreso de YNAB](https://support.ynab.com/en_us/progress-bars-a-guide-SkDEhot09). Distinguir lo gastado y lo disponible evita interpretar un porcentaje sin contexto. MARGEN conserva el sentido de su barra, que se llena al consumir.
- [Streaks](https://streaksapp.com/). La interacción repetida por actividad inspira conservar +1 en la propia tarjeta. Añadir rachas supondría otro objetivo de producto.
- [Botones](https://developer.apple.com/design/human-interface-guidelines/buttons) y [pestañas](https://developer.apple.com/design/human-interface-guidelines/tab-bars) de Apple. La referencia de 44 puntos inspira el objetivo web de 44 píxeles CSS. La navegación mantiene destinos estables y etiquetas visibles.
- [W3C, ampliación de texto](https://www.w3.org/WAI/WCAG21/Understanding/resize-text). La prueba de texto al 200 % aborda el solapamiento. Sigue pendiente valorar con el propietario la limitación del zoom táctil, especialmente para usuarios con baja visión.

## Qué probar después

| Prioridad | Propuesta pendiente | Criterio para decidir |
|---|---|---|
| 1 | Probar en iPhone 15 con el teclado abierto y la app instalada. | Un gasto en la última tarjeta debe poder guardarse y cancelarse sin perder de vista el campo ni tocar la barra inferior por error. |
| 2 | Comparar el formulario actual con un panel inferior si la prueba anterior revela problemas. | Mantener el número de pasos, conservar el contexto de la categoría y devolver el foco al cerrar. |
| 3 | Explorar categorías fijadas por el usuario si una lista larga obliga a desplazarse cada día. | Verificar si las categorías frecuentes se encuentran al primer intento. Evitar el reordenamiento automático después de +1. |
| 4 | Evaluar una opción de texto grande y ampliación con gestos. | Comprobar todas las pantallas con VoiceOver, tamaños de texto altos y uso con una mano. |

Estas conclusiones proceden de una revisión heurística y de pruebas con datos ficticios. Falta observar a personas usando el teléfono. No se midieron tiempos de tarea con usuarios ni se certificó conformidad de accesibilidad.
