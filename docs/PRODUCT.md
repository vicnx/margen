# MARGEN — Definición del Producto

El icono de MARGEN representa el margen disponible con un círculo abierto en dos tonos de verde.

> *"Controla lo que gastas. Controla lo que consumes. Conoce siempre tu margen."*

## Qué es MARGEN

MARGEN es una aplicación web personal, 100 % frontend y sin servidor propio, diseñada para controlar límites de gasto monetario y consumo cuantificable en distintos periodos. No pretende ser un gestor financiero tradicional (sin cuentas bancarias, conciliaciones ni contabilidad compleja), sino un panel claro y tranquilo para saber en todo momento cuánto margen queda disponible.

## Tipos de categorías

1. **Presupuestos monetarios** (`monetary`): límites expresados en moneda (por ejemplo, `Alimentación: 250 €/mes`, `Gasolina: 100 €/mes`, `Ocio: 80 €/mes`).
2. **Contadores cuantificables** (`quantity`): límites expresados en unidades (por ejemplo, `Tabaco: 5 unidades/día`, `Bebidas: 3 unidades/semana`).

## Periodos y comportamiento

- Periodos soportados: **diario** (`daily`), **semanal** (`weekly`) y **mensual** (`monthly`).
- **Orden de Inicio**. En Ajustes, «Reordenar tarjetas de Inicio» viene activado. Desactivarlo bloquea los cambios por arrastre y teclado, conservando el orden actual en el dispositivo. Mantén pulsada la tarjeta y arrástrala, o arrastra con el ratón. Con el foco en el nombre usa Alt y flecha arriba o abajo. Al soltar se guarda el orden en este dispositivo. Un toque breve abre el detalle y deslizar inmediatamente desplaza la pantalla. En Avisos solo se reordenan las tarjetas visibles. El orden inicial es alfabético. Las categorías sin posición guardada se añaden al final en orden alfabético. La pantalla Categorías mantiene su propio orden.
- **Inicio** muestra el total del periodo de cada categoría activa, incluso sin límite. En gastos y consumos semanales o mensuales se puede activar **Mostrar «Hoy» en Inicio** al crear o editar la categoría. El total diario aparece debajo del acumulado. La opción empieza desactivada, también para categorías antiguas. Junto al porcentaje se muestra el margen restante, el límite alcanzado o el exceso. Avisos reúne las categorías desde el 80 % incluido. Sin límite, la categoría solo aparece en Todas. Las diarias muestran únicamente Hoy. Se mantiene la barra si hay límite, el atajo +1 para consumos y el formulario con fecha visible y nota opcional. En Inicio y Actividad se puede elegir Hoy, Ayer u otra fecha de calendario. El alta empieza en Hoy. Al corregir se conserva la fecha original y se despliega la nota si existe. El importe o la cantidad admite coma o punto decimal sin separadores de miles.
- Al volver a la app, la fecha local y los periodos visibles se actualizan de inmediato.
- **Detalle de categoría** muestra el margen del periodo en curso. Las barras compactas que ya nombran el límite indican «Alcanzado» al 100 % y «Excedido» al superarlo. El historial resume el total acumulado y los días con registros. Presenta una fila con total y progreso por día, semana o mes, según la frecuencia configurada. Al abrir una fila se ven los registros por día y sus horas. Las categorías diarias usan Hoy, Ayer y Anteayer si hay registros en esos días. Los periodos futuros aparecen al final.
- Tras el historial, la gráfica del detalle compara los seis periodos completos más recientes según la frecuencia de la categoría. Usa su moneda o unidad actual e indica qué periodos carecen de registros compatibles.
- Inicio, Actividad, Categorías y Me deben muestran una confirmación flotante durante cuatro segundos sin desplazar las tarjetas. Los fallos de carga mantienen el botón Reintentar y la validación se indica junto al campo. Las correcciones que salen de la página visible de Actividad conservan su aviso en la pantalla. Para los registros de otra fecha, Inicio indica el día guardado. Para gastos monetarios muestra también el importe y avisa si la fecha cae fuera del periodo actual.
- En Ajustes se elige el formato de fecha por navegador. El predeterminado es día/mes/año. También se puede elegir mes/día/año o año-mes-día. Los meses muestran mes y año en el orden elegido y las copias añaden la hora en 24 horas. El calendario del sistema conserva su idioma.
- Al abrir MARGEN se muestran el menú y el estado de carga. Si el navegador no puede abrir los datos locales, se indica que se deben conservar los datos del sitio.
- En la PWA, MARGEN comprueba si hay una actualización al abrirla y al regresar a ella. Una vez descargada, aparece **Actualizar ahora**. El usuario confirma la recarga después de guardar lo que esté editando. **Ajustes → Actualizaciones** identifica la compilación y permite buscar manualmente.
- Si falla una recarga de Actividad, la lista disponible y las correcciones ya guardadas siguen visibles. El aviso permite reintentar la lectura.
- Actividad sustituye al Historial global. El acceso anterior `/#/history` redirige a `/#/activity`. Se presentan los movimientos de todas las categorías por día, con Hoy, Ayer y Anteayer para fechas recientes. Cada fila conserva el nombre histórico, muestra el icono actual cuando está disponible y señala las categorías archivadas. Los gastos incluyen moneda y los consumos usan el color de acento. Para una sola unidad se omite la unidad si coincide con el nombre de la categoría. Al pulsar la fila se abre el formulario de corrección y se marca la fila con el color de acento. Al pulsar otro movimiento se descarta el borrador sin guardar ni pedir confirmación y se abre el nuevo formulario. Durante el guardado hay que esperar a que termine la operación. La primera visita a Actividad tras iniciar o recargar la app consulta el mes actual. Al volver desde otra sección en la misma sesión se conservan el mes, los filtros, los bloques desplegados y la posición de lectura. Se actualizan los movimientos y se descarta cualquier borrador. En móvil se puede pulsar de nuevo la pestaña activa para regresar arriba. Las flechas permiten revisar meses anteriores y futuros y **Mes actual** permite volver. Cambiar de mes descarta la edición pendiente. Al corregir una fecha fuera del mes se mantiene la vista y se indica el mes de destino.
- En **Actividad**, al editar un movimiento se puede pulsar **Eliminar**. La confirmación muestra la categoría, el valor, la fecha y la nota guardados. **Cancelar** vuelve al borrador. **Confirmar eliminación** borra el movimiento del dispositivo sin posibilidad de deshacer en la aplicación. La categoría se mantiene. Si otra pestaña ha modificado el registro, se conserva su versión actual y se informa al usuario. Las copias anteriores en Drive permanecen intactas.
- **Filtros** permite combinar Todos, Gastos o Consumos con una categoría del mes, incluidas las archivadas. Al plegar el panel se muestran la selección, el número de coincidencias y **Limpiar filtros**. Las categorías se identifican por su id y el tipo corresponde al movimiento guardado. Cambiar de mes mantiene la selección. Recargar la aplicación la restablece. Un mes sin registros se distingue de una búsqueda sin coincidencias.
- Al cambiar los filtros se muestran hasta 30 resultados y se conserva la edición si la fila sigue visible. Si queda fuera de la lista, se cierra sin guardar ni confirmar eliminaciones. Los totales y el recuento incluyen todas las coincidencias del mes.
- El resumen mensual agrupa gastos por moneda y consumos por unidad. Sigue los filtros activos y muestra el total de todo el mes seleccionado aunque queden filas por cargar.
- **Comparar con el mes anterior** muestra los totales registrados de ambos meses con los mismos filtros. En meses cerrados indica cuánto aumentó o disminuyó cada total. Si el mes seleccionado sigue en curso, solo muestra los totales y avisa de que aún está en curso.
- **Ver evolución** muestra los últimos seis meses cerrados, aplica los filtros de Actividad y permite elegir una moneda o unidad. Los meses sin movimientos se identifican en la gráfica.
- Los días con varios movimientos muestran totales completos por moneda y por unidad, primero los importes y después los consumos. Si solo hay un movimiento se lee directamente su valor. Se muestran primero las 30 filas más recientes del mes. **Cargar más** amplía la lista en bloques de 30 sin alterar las sumas.
- El aviso del último `+1` en Inicio ofrece **Deshacer** hasta que se guarda otro registro o se sale de la pantalla. El aviso se oculta al abrir el formulario y vuelve si se cancela. Deshacer retira esa anotación y actualiza el total y el margen.
- El signo + se reserva para crear la categoría. Al editar, Guardar cambios y Cancelar se alinean con espacio entre ellos. Los avisos de alta y edición de categorías aparecen en la tarjeta. El archivado se confirma en esa tarjeta y se comunica junto a la lista. Los errores de validación se muestran debajo del campo que se puede corregir.
- En Ajustes se puede reintentar el guardado de un tema o color de acento aplicado para la sesión. Inicio y las barras del detalle de categoría usan los mismos avisos al acercarse al límite, alcanzarlo o superarlo.
- Inicio se abre directamente sin registro, bienvenida ni recordatorios. En **Ajustes → Copias de seguridad**, la opción **Conectar con Google Drive** permite guardar o recuperar versiones manualmente. Solo al solicitarlo se carga Google. Se necesita internet para consultar y guardar copias. Se muestra la cuenta y se verifica cada subida. No hay sincronización ni copias programadas.
- Se destaca la última versión y se pueden desplegar las anteriores en páginas de cinco, incluida la última en la primera página. MARGEN conserva las diez copias más recientes por cuenta. Al superar ese número elimina automáticamente las más antiguas después de verificar la nueva. Si el navegador no reconoce la versión más reciente, se ofrece revisarla o guardar aparte. Si cambia la última versión antes de subir, se detiene ese intento y se actualiza la lista. Ninguna de estas acciones mezcla datos.
- **Revisar** valida la copia y muestra fecha y recuentos antes de confirmar la sustitución local. Permite conservar la apariencia actual o restaurar tema, acento y mascota. Una copia sin mascota mantiene la local. La conexión sigue activa al navegar. Al recargar o caducar el permiso se ofrece **Renovar acceso** con la cuenta recordada. Al pulsar el correo de la cuenta conectada se muestran Cambiar cuenta y Desconectar. Desconectar u olvidar la cuenta borra el correo guardado localmente. [Activación y migración de archivos anteriores](GOOGLE_DRIVE.md).
- Un límite de cero indica una categoría sin límite. Los registros deben tener un importe o una cantidad mayor que cero.
- **Nunca se bloquean registros** por superar un límite; la interfaz informa mediante tres estados visuales coherentes en todos los temas:
  - `normal`: menos del 80 % consumido.
  - `aviso`: entre el 80 % y menos del 100 % consumido.
  - `excedido`: 100 % o más consumido.
- Cambiar la frecuencia conserva los registros anteriores. Cada registro guarda el límite configurado al anotarlo.

Desde el pie de Ajustes se accede a **Sobre MARGEN**, **Privacidad** y **Términos**. La política también se enlaza junto a la explicación del correo de la cuenta en el bloque de Drive. Son páginas públicas independientes, sin inicio de sesión. [Direcciones y publicación](GOOGLE_DRIVE.md).

## Funcionalidades en revisión

- **Ajustes → Apariencia → Mascota** ofrece Miga (esmeralda), Tiza (violeta) y Nimbo (cielo). Elegir una mascota aplica su acento y guarda ambas preferencias. El color se puede cambiar después en Ajustes. Mostrar mascota y Animar mascota vienen activados. Ocultarla quita también el resumen de Inicio y las caras de confirmaciones y estados vacíos. Las dos opciones se guardan en el dispositivo. Reducir movimiento del sistema tiene prioridad. Tocar el personaje alterna el saludo con corazón. El porcentaje de cada categoría permite consultar el margen detallado.
- **Resumen de Inicio.** Con categorías activas, un único personaje de cuerpo completo refleja todas las categorías con límite en sus respectivos periodos actuales. Avisos no altera el cálculo. Sin límites o sin actividad computable duerme. Con actividad y todos los consumos por debajo del 50 % se entusiasma, hasta el 80 % está contento, desde el 80 % está atento. Un límite alcanzado o excedido le preocupa y varios le entristecen. Prevalece el estado de mayor uso. El texto y los recuentos explican la situación sin depender del color ni del gesto.
- El manifiesto y los iconos de instalación están en la referencia de Git. La PWA permite el acceso a todas las pantallas y el registro sin conexión una vez completada la precarga inicial. Consulta [el estado de verificación](PROJECT_STATUS.md) para conocer su disponibilidad y [el checklist de Safari](RELEASE_READINESS.md#checklist-de-safari-en-iphone) para validar la instalación en iPhone.

## Pantallas y estados de interfaz

En Nueva deuda, Persona ofrece los tres nombres con deudas pendientes más recientes y sus saldos. Ver todas amplía la lista. Escribir filtra las sugerencias y permite introducir un nombre nuevo.

**Inicio → Me deben** se abre con un botón compacto en la cabecera. Tanto el acceso como el regreso a Inicio mantienen la misma pestaña. Permite anotar quién debe dinero, un importe positivo en euros, el concepto opcional y la fecha, que empieza en el día actual. Importe y Fecha comparten fila solo si ambos caben con holgura. En móvil estrecho, los cuatro campos se apilan con el mismo ancho. El total pendiente usa el color de acento. Cada persona aparece con su total en una fila desplegable y su inicial cuando cabe. Si hay una sola deuda se anticipan la fecha de origen y el concepto. Con varias se indica el recuento. La acción «Ya me pagó» registra el cobro de la anotación elegida. Al abrirla se ven las anotaciones con fecha, concepto, importe y acciones individuales. El agrupamiento ignora diferencias de mayúsculas y espacios y respeta las tildes. Las pendientes y cobradas se agrupan por separado. Marcar una anotación como cobrada la mueve al historial plegado y permite volver a dejarla pendiente. Se puede editar o eliminar con confirmación en ambos estados. La mascota elegida acompaña el estado vacío y las confirmaciones. Las deudas son independientes de los presupuestos y del historial de gastos y consumos.

Las copias actuales incluyen las deudas pendientes y cobradas. La vista previa muestra cuántas contiene la copia y avisa si van a sustituir a las locales. Restaurar una copia antigua conserva las deudas que ya están en el navegador.

| Pantalla | Comportamiento y casos límite | Código en `src/app/features/` |
|---|---|---|
| Inicio (`/#/dashboard`) | Muestra la fecha en español, los acumulados por periodo, el dato diario opcional y los márgenes. Sin categorías activas permite elegir gastos en euros o consumo en unidades. El formulario se abre en Categorías con el tipo e icono sugeridos, un límite editable de cero y el selector de iconos plegado. Al guardar se vuelve a Inicio. Distingue la carga inicial, la actualización y el error con reintento. La tarjeta enlaza al detalle. Con dos o más categorías se puede filtrar por Avisos sin modificar los registros ni el orden. | `dashboard/` |
| Categorías (`/#/categories`) | Primero se muestra la lista. Nueva categoría y Editar abren el formulario. Sin categorías activas se abre directamente al entrar. Al archivar la última se ofrece consultar Actividad. Alta y edición con nombre de hasta 80 caracteres, icono, frecuencia y límite. Las cuantificables requieren una unidad de hasta 30 caracteres. El alta monetaria usa EUR. Se confirma el archivado en la tarjeta y los registros quedan en Actividad. | `categories/categories.*`, `categories/category-form.*` |
| Detalle (`/#/categories/:id`) | Separa carga, error y categoría ausente. Sin movimientos muestra un único aviso y el acceso a Inicio si la categoría está activa. Cuando hay movimientos permite desplegar cada periodo, consultar la gráfica y ver los registros agrupados por día y sus horas. Las categorías archivadas se identifican en el encabezado si se llega al detalle. | `categories/category-detail.*`, `categories/category-trend.*` |
| Formulario de registro (en Inicio y Actividad) | Pide importe o cantidad positiva, fecha y nota opcional. Usa la fecha de hoy por defecto para un alta. En Actividad mantiene el tipo y el contexto original al corregir. Muestra errores junto al campo y permite cancelar. | `entries/entry-form.*` |
| Actividad (`/#/activity`) | Movimientos del mes agrupados por fecha, con filtros por tipo y categoría, incluidas las archivadas. Permite corregir valor, fecha y nota o eliminar con confirmación. Distingue un mes vacío de un error al cargar o actualizar. | `activity/` |
| Me deben (`/#/me-deben`) | Acceso en la cabecera de Inicio. Total pendiente con recuento de deudas y personas. Desglose desplegable por persona. Historial de cobradas plegado. | `receivables/` |
| Ajustes (`/#/settings`) | Permite elegir tema y acento, previsualizar estados del margen, gestionar copias y consultar los créditos. Copias de seguridad se muestra primero e indica cuántas copias están visibles o cuántas hay en total. Apariencia resume el tema, el color y la mascota en filas desplegables. Restablecer tema y color está dentro de Apariencia. La guía de límites se puede desplegar por separado. | `settings/` |

La portada y las rutas desconocidas llevan a Inicio. Actividad sin movimientos permite ir a Inicio. Si el filtro Avisos queda vacío se puede volver a Todas. El indicador de carga mantiene el texto con movimiento reducido y las actualizaciones de Inicio conservan las tarjetas visibles. En móvil hay navegación inferior y en ordenador se usa la barra lateral. Los patrones visuales y de accesibilidad se recogen en la sección siguiente.

## Diseño visual y accesibilidad

### Identidad y jerarquía

La interfaz presenta un dato principal por tarjeta, con la cantidad o importe en primer plano, un indicador de margen y una acción clara para anotar. Los encabezados orientan por pantalla y las superficies elevadas agrupan formularios, confirmaciones e historial. El logotipo compartido por el menú y la pestaña vive en `public/favicon.svg`. La interfaz usa iconos Lucide para acciones y navegación, y emojis configurables para categorías. Al crear o editar, Cambiar abre un diálogo centrado tanto en móvil como en escritorio. Los 80 iconos aparecen en ocho secciones seguidas. El icono elegido se resalta. Tocar otro lo selecciona y cierra el panel. Cerrar conserva el anterior.

### Paleta y tipografía

[Los estilos globales](../src/styles.css) son la referencia de colores. Los componentes consumen variables semánticas para superficies (`--bg-*`), texto (`--text-*`), bordes, acentos y estados de margen. Las muestras de Ajustes usan los mismos atributos `data-theme` y `data-accent` que el documento.

| Tema | Fondo principal | Aspecto |
|---|---|---|
| Graphite | `#121316` | Carbón, predeterminado. |
| Light | `#f6f7f5` | Claro cálido. |
| Midnight | `#0b101b` | Azul nocturno. |
| Forest | `#0f1714` | Verde bosque. |

| Acento | Valor base de `--accent` | `--accent` en Light |
|---|---|---|
| Esmeralda (predeterminado) | `#42b889` | `#176647` |
| Cielo | `#4aa3e8` | `#155e96` |
| Ámbar | `#e09c34` | `#89550c` |
| Rosa | `#ea8196` | `#a0354d` |
| Violeta | `#a593f1` | `#5846b3` |

El verde, el ámbar y el rojo comunican los estados del margen junto con etiquetas visibles. El acento sólido marca la pestaña móvil activa. El acento suave identifica la sección de escritorio y los iconos de categoría. Los botones primarios usan un acento sólido con texto blanco y un tono más oscuro al pasar el puntero. La fuente preferida declarada es Inter, con fuentes de sistema como alternativa. El repositorio no incluye una fuente Inter ni la carga desde una URL.

### Componentes y respuesta visual

En Light, el indicador ámbar de aviso usa `#b57412` para alcanzar un contraste de 3,10:1 sobre la pista. Los estados mantienen sus etiquetas visibles. [Auditoría M-004](RELEASE_READINESS.md).

- `shared/ui/card/`, `button/` y `page-header/` definen tarjetas, acciones y títulos. Las tarjetas usan `rounded-2xl` y bordes sutiles. Botones, formularios y navegación usan radios de la familia `rounded-xl` o `0.75rem`.
- `shared/ui/category-margin/` y `progress-bar/` representan el límite y el consumo. La barra se limita visualmente al 100 % y el texto permite leer el porcentaje o el estado. `features/categories/category-trend.*` muestra una gráfica de barras horizontales con importes en texto y marca los periodos sin registros compatibles.
- `shared/ui/entry-confirmation/` y `confirmation-badge/` presentan una confirmación flotante sobre la navegación para los registros y mantienen el aviso de Drive en su sección. Los errores de campo se asocian a las entradas y los contenedores anuncian carga o error mediante `role="status"` o `role="alert"`. Los elementos utilizables por teclado tienen un contorno de foco visible.
- La pestaña activa se distingue por el fondo sólido del icono y el texto en negrita. Si hay poco espacio para las etiquetas, se muestran en dos filas sin iconos. Al tocar otra pestaña se entra por el principio. Repetir la pestaña actual vuelve arriba sin recargar. Los botones compartidos y la barra inferior responden a la pulsación con un cambio de opacidad. Con movimiento permitido, la pantalla entra con una transición de opacidad de 120 ms y los botones cambian de color en 150 ms. La barra de margen usa 300 ms si se permite el movimiento. La aplicación incorpora sprites para las mascotas en `public/mascots/`, con parpadeo y movimiento solo cuando el usuario permite animaciones. La reacción distingue el margen normal, el aviso, el límite exacto y el exceso.

### Diseño adaptable e instalación

[AppShell](../src/app/core/layout/app-shell/app-shell.html) deja la cabecera a cada pantalla y mantiene cuatro accesos en la barra inferior de móvil, con espacio reservado para el área segura inferior. A partir de `md`, la navegación pasa a la barra lateral y el contenido se centra con un ancho máximo `max-w-5xl`. Los botones compartidos permiten varias líneas y tienen una altura mínima de 44 px en dispositivos táctiles. Inicio y Categorías comparten el icono, nombre y flecha al detalle. Los formularios de categorías y registros dan el ancho disponible a la acción principal en móvil. En Inicio la cabecera móvil se integra con la fecha y Me deben. La rejilla usa el espacio que queda tras reservar la barra lateral. Las acciones pasan debajo del total si la tarjeta es estrecha. [Revisión móvil y referencias](INICIO_MOVIL.md). Los formularios permiten teclado decimal en los campos numéricos. En dispositivos de uso táctil sin puntero de precisión, la aplicación limita el zoom por pellizco y doble toque y usa campos de al menos 16 px. Esto reduce la posibilidad de ampliar el texto con gestos. Se conserva el desplazamiento en ambos ejes.

El [manifiesto](../public/manifest.webmanifest) ofrece modo `standalone`, iconos y ámbito relativo al despliegue. La instalación depende del navegador. La verificación del uso sin conexión y de la experiencia en iPhone figura en [el estado del proyecto](PROJECT_STATUS.md).
