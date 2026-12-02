# MARGEN — Definición del Producto

> *"Controla lo que gastas. Controla lo que consumes. Conoce siempre tu margen."*

## Qué es MARGEN

MARGEN es una aplicación web personal, 100 % frontend y sin servidor propio, diseñada para controlar límites de gasto monetario y consumo cuantificable en distintos periodos. No pretende ser un gestor financiero tradicional (sin cuentas bancarias, conciliaciones ni contabilidad compleja), sino un panel claro y tranquilo para saber en todo momento cuánto margen queda disponible.

## Tipos de categorías

1. **Presupuestos monetarios** (`monetary`): límites expresados en moneda (por ejemplo, `Alimentación: 250 €/mes`, `Gasolina: 100 €/mes`, `Ocio: 80 €/mes`).
2. **Contadores cuantificables** (`quantity`): límites expresados en unidades (por ejemplo, `Tabaco: 5 unidades/día`, `Bebidas: 3 unidades/semana`).

## Periodos y comportamiento

- Periodos soportados: **diario** (`daily`), **semanal** (`weekly`) y **mensual** (`monthly`).
- **Inicio** muestra lo registrado hoy en cada categoría activa y una barra de progreso del límite diario, semanal o mensual, según su configuración. Los contadores permiten sumar una unidad con un toque o introducir otra cantidad. Los gastos se registran por importe. El formulario permite cambiar la fecha y añadir una nota.
- Al volver a la app, la fecha local y los periodos visibles se actualizan de inmediato.
- **Detalle de categoría** muestra el margen del periodo en curso. El historial resume el total acumulado y los días con registros. Presenta una fila con total y progreso por día, semana o mes, según la frecuencia configurada. Al abrir una fila se ven los registros por día y sus horas. Las categorías diarias usan Hoy, Ayer y Anteayer si hay registros en esos días. Los periodos futuros aparecen al final.
- La gráfica del detalle compara los seis periodos completos más recientes según la frecuencia de la categoría. Usa su moneda o unidad actual e indica qué periodos carecen de registros compatibles.
- Al guardar un registro en Inicio o corregirlo en Historial, aparece una confirmación breve junto a su cantidad o importe. Para los registros de otra fecha, Inicio indica el día guardado.
- Si falla una recarga del Historial, la lista disponible y las correcciones ya guardadas siguen visibles. El aviso permite reintentar la lectura.
- Historial muestra primero los 30 registros más recientes. **Cargar más** añade los anteriores y conserva los que ya se ven.
- Junto al último `+1` guardado, Inicio ofrece **Deshacer** hasta que se guarda otro registro o se sale de la pantalla. La acción retira esa anotación y actualiza el total y el margen.
- Los avisos de alta y edición de categorías aparecen en la tarjeta. El archivado se confirma en esa tarjeta y se comunica junto a la lista. Los errores de validación se muestran debajo del campo que se puede corregir.
- En Ajustes se puede reintentar el guardado de un tema o color de acento aplicado para la sesión. Inicio y las barras del detalle de categoría usan los mismos avisos al acercarse al límite, alcanzarlo o superarlo.
- En **Ajustes → Copias de seguridad** se puede descargar una copia JSON y abrirla en otro navegador. La restauración pide confirmación tras validar el archivo y permite elegir si también se recupera la apariencia.
- **Nunca se bloquean registros** por superar un límite; la interfaz informa mediante tres estados visuales coherentes en todos los temas:
  - `normal`: menos del 80 % consumido.
  - `aviso`: entre el 80 % y menos del 100 % consumido.
  - `excedido`: 100 % o más consumido.
- Cambiar la frecuencia conserva los registros anteriores. Cada registro guarda el límite configurado al anotarlo.

