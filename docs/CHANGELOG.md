# MARGEN — Registro de actividad

Las entradas se ordenan de más reciente a más antigua. Para cada tarea nueva indica la fecha y el título, el objetivo, el comportamiento anterior y el nuevo cuando corresponda, los cambios y archivos, las decisiones y desviaciones del encargo, los problemas, qué verificaste y con qué resultado, el estado y los pendientes. Agrupa los cambios de una misma tarea y conserva las entradas anteriores. Consulta [el estado actual](PROJECT_STATUS.md) para saber qué sigue vigente.

## 2026-12-29 · Formato de fecha, identidad y mantenimiento

- **Cambios.** El campo nativo mostraba el orden del navegador. DateField y DateFormatService aplican la preferencia de Ajustes a formularios, vistas, avisos y copias. Se mantiene día/mes/año por defecto. Se renovaron los iconos en public/, el README y las reglas de AGENTS.md. El agente decide la versión por entrega. Se mantiene 1.0.0 como primera entrega pendiente.
- **Verificación.** Las pruebas de Actividad y Me deben cubren la fecha visible y el valor ISO. Brave en inglés confirmó la persistencia de los tres formatos. Se acotaron las fuentes de Tailwind al detectar un exceso del presupuesto inicial. Pasaron 160 pruebas en 25 archivos y la compilación local para Pages quedó en 499,53 kB sin avisos. Pendiente validar Safari y Pages tras publicar.

## 2026-12-29 · Fechas españolas y versión de MARGEN

- **Cambios.** Las fechas completas usan día, mes y año. Los periodos mensuales muestran mes y año. Ajustes toma la versión de package.json y añade el identificador de Pages. Se fijó la primera versión en 1.0.0 y se sincronizó package-lock.json. Los datos y las copias conservan su formato interno.
- **Verificación.** Pasaron 159 pruebas en 25 archivos y la compilación local para Pages. Los selectores nativos solicitan es-ES y dependen del dispositivo. Pendiente comprobarlos en Safari.

## 2026-12-29 · Personas con deudas pendientes

- **Cambios.** Nueva deuda muestra hasta tres nombres con saldo pendiente, permite ampliar la lista y filtra al escribir. La selección lleva al importe sin copiar el saldo. Se añadió una prueba del formulario y se compartió el formato de importes.

- **Verificación.** Pasaron las cinco pruebas del formulario y agrupación y la compilación local de Pages. Pendiente comprobar el teclado en iPhone.

## 2026-12-23 · Iconos de Ajustes separados de la carga inicial

- **Cambios.** El generador separa los seis trazados exclusivos de Ajustes de los iconos comunes. El código de dibujo sigue compartido. El paquete inicial pasa de 501,10 a 499,64 kB con el mismo presupuesto de 500 kB.
- **Verificación.** Pasaron 156 pruebas, la compilación local de Pages y la comprobación en Brave a 390 px de los iconos de Ajustes y navegación. Sin publicación.

## 2026-12-23 · Evolución de seis meses en Actividad

- **Cambios.** Ver evolución carga una gráfica de seis meses cerrados con los filtros de Actividad. Las monedas y unidades se eligen por separado. La consulta usa el índice de fecha y la zona guardada. Las barras y su formato se comparten con el detalle de categoría.
- **Verificación.** Pasaron 156 pruebas en 24 archivos. Brave mostró seis periodos con datos ficticios y sin desbordamiento a 320 px con texto al 200 %. Pages compila con 501,10 kB iniciales sobre el aviso de 500 kB. Sigue pendiente Safari real.

## 2026-12-22 · Diferencia entre meses cerrados en Actividad

- **Cambios.** La comparación indica cuánto subió o bajó cada total frente al mes anterior, o si quedó igual. La diferencia se muestra solo para meses cerrados y se mantiene separada por moneda o unidad. Se reutiliza la aritmética decimal de los movimientos.
- **Verificación.** Pasaron 155 pruebas. Brave mostró 3,50 € más y 2 litros menos con registros ficticios y omitió la diferencia en el mes en curso. Sin desbordamiento a 320 px con texto al 200 %. Pages conserva el aviso previo por 388 bytes sobre el presupuesto inicial. Cambio local sin publicación.

## 2026-12-22 · Comparación con el mes anterior en Actividad

- **Cambios.** ActivityMonthComparison consulta el mes inmediato anterior al abrir la comparación. Reutiliza el filtro del listado y separa los totales por moneda o unidad. Distingue la ausencia de coincidencias de un fallo de lectura. El mes en curso se identifica como tal.
- **Verificación.** Pasaron 154 pruebas. Brave mostró ambos meses con movimientos ficticios, aplicó el filtro de Consumos a las dos columnas y abrió y cerró la comparación. Sin desbordamiento observado a 320 px con texto al 200 %. La compilación de Pages conserva el tamaño inicial y el aviso previo de 388 bytes sobre el presupuesto. Pendiente Safari real.

## 2026-12-22 · Resumen mensual de Actividad

- **Cambios.** ActivityMonthSummary presenta gastos por moneda y consumos por unidad. Activity usa los movimientos filtrados de todo el mes y la misma suma y formato que los totales diarios. El resumen se oculta si no hay coincidencias.
- **Verificación.** Pasaron 152 pruebas en 24 archivos. En Brave, con 35 movimientos ficticios, el total se mantuvo al pasar de 30 a 35 filas y el filtro Consumos dejó solo la cantidad en litros. Sin desbordamiento a 320 px y texto al 200 %. Compilación local de Pages con el aviso previo de 388 bytes sobre el presupuesto inicial.

## 2026-12-22 · Verificación de la actualización con retención de Drive

- **Verificación.** Brave actualizó desde los archivos publicados de `73eeb2e` a la compilación local con rotación. Tras cancelar y confirmar en intentos separados, la versión nueva redujo 11 copias ficticias a 10. Los datos locales coincidieron incluso tras recargar sin conexión.
- **Prueba de regresión.** Si Drive rechaza una eliminación intermedia, el servicio detiene la limpieza, conserva la nueva copia verificada y comunica el error. Pasaron 151 pruebas en 24 archivos. Queda pendiente el ensayo en Safari y con una cuenta real de pruebas.

## 2026-12-22 · Limpieza automática de copias antiguas

- **Cambios.** Al guardar, MARGEN verifica la nueva copia y elimina las sobrantes de Drive por orden de antigüedad, sin confirmación adicional. Se retiraron el diálogo y su estado. Conectar, revisar o restaurar no inicia una limpieza.
- **Seguridad.** Si falla el guardado o cambia el historial, se preservan las copias anteriores. Si Drive interrumpe una limpieza, el usuario conserva la nueva y puede completar la rotación con un guardado posterior.
- **Verificación.** Pasaron 150 pruebas en 24 archivos y la compilación local para Pages con el aviso previo de 388 bytes sobre el presupuesto inicial. Con Drive simulado se comprobó el paso de 11 a 10 copias mediante un solo guardado, con verificación previa a la eliminación. No se operó sobre cuentas reales. Cambio local sin publicación.

## 2026-12-22 · Límite de diez copias en Google Drive

- **Cambios.** Al guardar por encima de diez copias por cuenta, Ajustes pide confirmación y verifica la nueva antes de eliminar definitivamente las más antiguas. Si el inventario cambia, se detiene la eliminación. DriveService lista todas las páginas y limita las operaciones a copias JSON en el espacio de MARGEN. Se actualizó el aviso de privacidad.
- **Verificación.** Pasaron 149 pruebas y la compilación local de Pages. Brave con Drive simulado pasó de 11 copias a 10 y confirmó que cancelar no escribe y que se verifica antes de eliminar. Sigue el aviso de 388 bytes sobre el presupuesto inicial.
- **Estado.** Cambio local con pruebas simuladas. El límite se aplicará al guardar y confirmar. Conectar, revisar o restaurar por sí solos conserva todas las copias.

## 2026-12-22 · Recuento y revisión del historial de Drive

- **Cambios.** BackupHistory indica cuántas copias están visibles si hay más páginas y muestra el total al llegar a la última. SettingsBackup conserva la lista desplegada durante la vista previa y devuelve el foco al botón de origen al cancelar. No se modifican las operaciones de Drive ni la retención.
- **Verificación.** Pasaron 145 pruebas en 24 archivos. En Brave a 390 px con Drive simulado se verificó el paso de 5 copias visibles a 6 guardadas y la vuelta a la misma fila al cancelar. La compilación de Pages conserva el aviso previo por 388 bytes sobre el presupuesto inicial. Cambio local, sin publicación.

## 2026-12-22 · Aviso y aplicación de actualizaciones de la PWA

- **Cambios.** AppUpdateService consulta el service worker al abrir, volver a primer plano o recuperar conexión, sin solapar comprobaciones y con un intervalo automático de cinco minutos. AppUpdateNotice pide confirmación antes de recargar y espera a que termine una restauración. SettingsUpdate muestra la revisión de Git inyectada por GitHub Actions y ofrece la comprobación manual.
- **Verificación.** Pasaron 143 pruebas en 23 archivos. En Brave se actualizaron dos compilaciones en el mismo origen, conservando IndexedDB incluso tras recargar sin conexión. Las compilaciones locales quedaron en 500,39 kB iniciales sobre el aviso de 500 kB.
- **Estado.** Implementación local. Pendiente comprobar dos versiones consecutivas desde el icono del iPhone sobre HTTPS. La función no modifica las copias de Drive.

## 2026-12-22 · Retirada de los datos de prueba de Ajustes

- **Cambios.** Se retiraron el bloque de Ajustes, el generador de datos de ejemplo y el reemplazo de módulos que lo activaba en `angular.json`. Se conservan las vistas previas de límites y los registros guardados. La opción solo existía en desarrollo.
- **Verificación.** Pasaron 140 pruebas en 22 archivos y las compilaciones de desarrollo y Pages. Brave abrió Ajustes a 390 px con Copias de seguridad, Apariencia y Créditos disponibles, sin el bloque retirado ni desbordamiento horizontal.

## 2026-12-22 · Limpieza del arranque local

- **Cambios.** Arranque con tres estados, apertura, disponible y error. Se retiraron el temporizador, la suscripción al bloqueo de Dexie y los textos intermedios. Se conservan el mensaje inicial, el aviso de error, los cambios funcionales previos y las pruebas de restauración.
- **Verificación.** Pasaron 140 pruebas en 22 archivos. Se corrigió el dato de prueba duplicado que producía un aviso en Actividad. Brave con perfil aislado abrió Inicio con IndexedDB real. La compilación de Pages quedó en 499,35 kB iniciales sobre el límite de 500 kB. La carga y el fallo simulados se verificaron en las pruebas automatizadas de Angular.

## 2026-12-22 · Avisos de arranque y error del paquete de Windows

- **Hallazgo.** Dos orígenes nuevos sin datos antiguos ni código de MARGEN devolvieron UnknownError al crear una base ficticia en el navegador integrado. Windows devolvió `0x80070199` al abrir los archivos recién creados en una de las carpetas de prueba, porque el paquete esperaba que estuvieran cifrados. Quitar el atributo EFS de la carpeta vacía no resolvió el fallo.
- **Cambios.** App vuelve a mostrar los avisos de carga, espera y bloqueo y ofrece una explicación si no se puede abrir IndexedDB. Se mantiene una sola apertura de arranque. Se añadieron una prueba de interfaz y los avisos en producto y arquitectura. Sin cambios de esquema ni de Drive.
- **Verificación y pendientes.** Pasaron 140 pruebas en 22 archivos y la compilación local para Pages. Sigue el aviso de claves duplicadas de una prueba de Actividad. Queda verificar la reparación del paquete de Windows con la opción que conserva los datos y la restauración de Drive en Safari real.

## 2026-12-22 · Retirada del reintento de arranque y aislamiento de la incidencia

- **Hallazgo.** El propietario reprodujo el error en el navegador integrado con la API nativa de IndexedDB y sin cargar MARGEN. También falló al abrir en ese perfil una copia legible en Chrome. La causa interna concreta en Chromium o Windows sigue pendiente.
- **Cambios.** Se restauró el arranque anterior de Angular en App, app.config e index.html, se retiró database-startup.ts y su prueba, y se eliminó la página de diagnóstico temporal. Se conservaron las pruebas de restauración y se actualizaron estado, arquitectura, producto y preparación.
- **Alcance.** No se cambió el esquema de datos ni el código de Drive. La comprobación de restauración con Drive en Safari real permanece pendiente.
- **Verificación.** La publicación y la candidata mostraron Inicio con copias aisladas de la misma base y devolvieron exactamente el mismo contenido. Pasaron 139 pruebas en 22 archivos. Permanece el aviso de claves duplicadas de la prueba de Actividad. Compilación local de Pages con 498,71 kB iniciales sobre un presupuesto de 500 kB.

## 2026-12-22 · Restauración de copias antiguas de Google Drive

- **Pruebas.** Se añadió una prueba de integración por cada formato en `data.integration.spec.ts`. Ambas recorren la descarga simulada, la validación, la vista previa, la confirmación y la reapertura de IndexedDB. Una versión desconocida y la vista previa dejan intacto el contenido local. La v1 conserva las deudas existentes y la v2 aplica las que contiene la copia.
- **Estado.** Pasaron 140 pruebas en 22 archivos. La suite de Actividad emitió un aviso Angular por un identificador repetido en sus datos de prueba. Se amplió el [checklist de Safari](RELEASE_READINESS.md). Sigue pendiente confirmar Google Drive y Safari reales en un origen HTTPS de pruebas.

## 2026-12-21 · Compatibilidad con datos existentes

- **Objetivo.** Comprobar la actualización desde GitHub Pages y distinguir un fallo de apertura en un perfil del navegador de un problema de migración.
- **Verificación.** Chrome instaló la compilación local bajo `/margen/` desde los archivos publicados. Conservó todas las filas ficticias y pudo recargar sin conexión. Las migraciones desde los esquemas 1, 2 y 3 conservaron todas las filas anteriores y completaron las preferencias ausentes. [Evidencia y pruebas pendientes](RELEASE_READINESS.md).
- **Estado.** La copia del almacenamiento afectado abrió en otro perfil y se verificó tras cerrar y volver a abrir. El perfil original se preservó. La causa interna del fallo de apertura y la actualización en Safari real siguen pendientes. Se actualizaron el estado y la preparación sin modificar el código de la aplicación.

## 2026-12-21 · Pantalla negra y reintento de apertura de IndexedDB

- **Problema.** El navegador notificó UnknownError al abrir el almacenamiento y Dexie quedó cerrado. Los inicializadores de tema y mascota impedían mostrar Angular durante la espera. El reintento de Inicio repetía una lectura sobre la base cerrada.
- **Cambios.** index.html muestra la carga inicial. App, app.config y core/services/database-startup.ts separan la apertura del montaje de la navegación. Se reutiliza LoadError para reabrir la base y se distingue la actualización bloqueada por otra conexión. Se actualizan app.spec, producto, arquitectura, estado y preparación. Sin cambios de esquema ni borrado de datos.
- **Verificación.** Se reprodujo el comportamiento anterior con el error de apertura simulado y se verificó la recuperación tras reintento con registros ficticios. [Resultados en Chrome y prueba de una conexión antigua](RELEASE_READINESS.md). 138 pruebas en 22 archivos, TypeScript, Prettier y git diff --check correctos. Se ajustó la implementación tras superar inicialmente el presupuesto de compilación. Pages quedó en 499,87 kB sin subir el límite.
- **Estado.** Corrección local sobre b2cde51. Se desconoce la causa subyacente del fallo de almacenamiento en el perfil original. Pendientes confirmar allí el acceso y validar Safari real. Sin commit ni publicación.

## 2026-12-21 · Filtros por categoría y tipo de movimiento

- **Objetivo.** Acotar los movimientos del mes sin ocupar espacio en móvil cuando los filtros están cerrados.
- **Cambios.** ActivityHeader integra el selector mensual y los filtros definidos en activity-filter.model. Activity aplica la selección antes de calcular totales y paginar. ActivityPosition conserva los filtros en memoria. DashboardHeader comparte los estilos del selector con Actividad en styles.css. Se actualizaron activity.spec, README, producto, arquitectura, estado y preparación.
- **Decisiones.** La categoría se distingue por identificador y el tipo se lee del movimiento histórico. La selección se mantiene al cambiar de mes. Se conservan los borradores que siguen visibles. Al ocultar la fila se descartan el borrador y cualquier confirmación pendiente sin borrar nada.
- **Problemas y comprobaciones.** Se corrigió el resumen que se partía letra a letra a 320 px con texto al 200 %. Pasaron 137 pruebas en 22 archivos, TypeScript, Prettier, git diff --check y compilación para Pages. [Comprobaciones en Chrome](RELEASE_READINESS.md).
- **Estado.** En el árbol de trabajo sobre b2cde51 junto a la eliminación individual. Pendiente Safari real y revisión del propietario. Sin commit ni publicación.

## 2026-12-21 · Eliminación de movimientos desde Actividad

- **Objetivo.** Permitir eliminar una anotación errónea desde el editor, con confirmación explícita y sin añadir acciones a las filas cerradas.
- **Cambios.** Activity y MovementEditor coordinan edición y borrado. EntryForm y EntrySummary se reutilizan junto con MovementRow y EntryAmountPipe. Button y DeleteConfirmation comparten el estilo, el foco y la confirmación con ReceivableActions y Receivables. Cambian los modelos entry y ui. EntryDataService comparte una eliminación transaccional con Deshacer +1 y conserva el registro si cambió desde su lectura. Actualizados README, producto, arquitectura, estado y preparación.
- **Decisiones.** La confirmación identifica los datos guardados. Cancelar mantiene el borrador y cambiar de movimiento lo descarta. El borrado individual es definitivo en la aplicación. La categoría y las copias anteriores permanecen intactas.
- **Problemas y comprobaciones.** Se corrigieron el tipado de la consulta de botones, la unidad redundante en la confirmación y dos comprobaciones de foco que se adelantaban al renderizado. Pasaron 133 pruebas en 22 archivos, incluidas activity.spec y data.integration.spec. TypeScript, Prettier, git diff --check y compilación para Pages correctos. [Recorrido de Chrome y pruebas de conflicto](RELEASE_READINESS.md).
- **Estado.** En local sobre b2cde51. Pendientes revisión del propietario y Safari real. Sin commit ni publicación.

## 2026-12-21 · Commit mensual y recuperación de la posición en Actividad

- **Objetivo.** Registrar el selector y los totales y resolver la pérdida de la posición de lectura al cambiar de sección.
- **Cambios.** Commit local e6d6417 con los 21 archivos de la consulta mensual. Se excluyó la configuración local de VS Code. Después se modificaron activity.ts y activity.spec.ts y se añadió activity-position.ts. Actualizados producto, arquitectura, estado y preparación.
- **Decisión.** Se guarda en memoria la vista de esta sesión. Se vuelve a leer el mes y se recupera la primera fila visible para compensar nuevas altas. Si falta se utiliza la posición anterior. Al recargar se abre el mes actual. El borrador se descarta al salir.
- **Verificación.** 128 pruebas en 22 archivos, TypeScript, Prettier, git diff --check y compilación para Pages correctos. [Recorrido de navegación con Chrome](RELEASE_READINESS.md).
- **Estado.** La posición de lectura queda en el árbol de trabajo sobre e6d6417. Sin push ni despliegue. Pendiente la comprobación en Safari real.

## 2026-12-21 · Consulta mensual y totales diarios en Actividad

- **Objetivo.** Revisar un mes con totales completos por moneda y unidad aunque se muestren solo parte de las filas.
- **Cambios.** Activity y MonthSelector gestionan el mes y la presentación en bloques de 30. EntryDayHeader se comparte con CategoryDetail. EntryDataService, entry.model y entry-history sustituyen el cursor global por una consulta mensual acotada y agrupada por fecha local. Se conserva IndexedDB v4. Cambian activity.spec, data.integration.spec, README, producto, arquitectura, estado y preparación.
- **Decisiones.** Se abre el mes actual. Cambiar de mes descarta el borrador. Una corrección que cambia de mes deja un aviso con el destino. Un día con un único registro muestra el valor en su fila.
- **Incidencias y verificación.** Se corrigieron el corte del nombre del mes al ampliar texto y una prueba dependiente del texto anterior del estado vacío. Tras un bloqueo al arrancar Vitest se repitió la suite completa con 125 pruebas correctas en 22 archivos. TypeScript, Prettier, git diff --check y compilación de Pages correctos. [Verificación en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre d7709ac. Pendientes Safari real y revisión del propietario. Al volver desde otra sección se abre el mes actual.

## 2026-12-21 · Interacción entre movimientos de Actividad

- **Objetivo.** Al editar se bloqueaban todas las filas. El fondo al pasar el ratón coincidía con el de selección y quedaba pegado al contenido.
- **Cambios.** En features/activity se ajustaron activity.ts y su plantilla, los estilos y la plantilla de MovementRow y las pruebas de Activity. Hay un único editor y se descarta su borrador al cambiar de movimiento. En features/entries, EntryForm expone el estado de guardado para proteger la escritura y mejora la respuesta visual de la fecha y la nota. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** 121 pruebas en 22 archivos, TypeScript, Prettier, git diff --check y compilación para Pages correctos. [Recorrido en Chrome con ratón, teclado y entrada táctil](RELEASE_READINESS.md).
- **Estado.** Local sobre 793a3f4. Queda validar el cambio entre filas en Safari con teclado en pantalla.

## 2026-12-21 · Actividad y movimientos, primera fase

- **Objetivo.** Sustituir la lista de Historial por filas compactas que se puedan pulsar para corregirlas. Se mantienen los cuatro accesos y la ruta anterior redirige a Actividad.
- **Cambios.** features/history pasa a features/activity con Activity y MovementRow. Cambian las rutas, AppShell, Categorías, CategoryDataService y los estilos de CategoryLink. El detalle y Actividad reutilizan las fechas relativas de LocalDayService, entry-history y el formato de importes. Se conservan el formulario y la paginación. Actualizados README, producto, arquitectura, estado y preparación.
- **Verificación.** 119 pruebas en 22 archivos, TypeScript, Prettier, git diff --check y compilación para Pages correctos. [Recorrido de 65 movimientos y corrección táctil](RELEASE_READINESS.md).
- **Estado.** Local sobre 793a3f4. Pendientes Safari real, revisión del propietario y recuperación de la posición al volver a Actividad. Las estadísticas y los totales por periodo quedan para fases posteriores.

## 2026-12-21 · Personajes de cuerpo completo y resumen de Inicio

- **Cambio.** Dashboard, DashboardCompanion y MascotCharacter presentan un personaje SVG según las métricas globales. mascot-mood, mascot.model y MascotService definen el cálculo y las preferencias. CategoryMargin conserva el detalle al pulsar el porcentaje. Ajustes y SettingsAppearance comparten SettingsSwitch. MascotAvatar respeta la visibilidad y el movimiento. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** La primera comprobación detectó que faltaba enlazar el saludo. Corregido y cubierto por una prueba. Pasaron 116 pruebas en 22 archivos, TypeScript, Prettier, git diff --check y compilación para Pages. [Comprobaciones en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 5598edb. Pendientes Safari real y revisión del propietario. Los dos interruptores son locales a cada dispositivo.

## 2026-12-21 · Centrado del selector en móvil

- **Cambio.** category-icon-picker.css elimina el anclaje inferior y comparte el centrado con escritorio. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Compilación para Pages, Prettier, git diff --check y [mediciones en Chrome](RELEASE_READINESS.md) correctas.
- **Estado.** Local sobre 668559b. Pendiente Safari en iPhone.

## 2026-12-21 · Panel de iconos sin filtros

- **Cambio.** CategoryIconPicker usa un diálogo nativo con ocho secciones, el botón compartido y estilos del tema. Se retiraron el buscador, el desplegable y las palabras clave de category-icons.ts. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Adaptada la prueba del selector. Pasaron 112 pruebas, Prettier, git diff --check y compilación para Pages. [Comprobaciones en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 668559b. Pendiente Safari real.

## 2026-12-21 · Selector de iconos de categorías

- **Cambio.** CategoryIconPicker pasa de 10 a 80 opciones con grupos, búsqueda y vista plegada. CategoryForm usa el mismo selector en todas las altas y ediciones. Catálogo en category-icons.ts. Se conserva el formato de datos y los iconos previos. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** category-icon-picker.spec.ts comprueba la conservación de opciones, duplicados, búsqueda y reapertura. Pasaron 112 pruebas en 20 archivos, compilación para Pages, Prettier y git diff --check. [Prueba en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 668559b. Pendiente Safari real.

## 2026-12-21 · Bloqueo del orden de Inicio

- **Cambio.** Settings incorpora un interruptor activo por defecto. DashboardOrderService conserva la preferencia en el dispositivo y Dashboard bloquea arrastre y teclado sin borrar el orden. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** dashboard.spec.ts cubre el bloqueo por teclado. Pasaron 110 pruebas en 19 archivos, Prettier, git diff --check y compilación para Pages. [Comprobación de persistencia en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 8b6dca2. Pendiente Safari real.

## 2026-12-21 · Arrastre directo de tarjetas en Inicio

- **Cambio.** El propietario pidió conservar las tarjetas sin botón ni pantalla de ordenación. DashboardOrder pasa a ser una directiva. Dashboard guarda al soltar y conserva los huecos de las categorías ocultas por Avisos. Se restauró DashboardHeader y se adaptaron estilos, pruebas, producto, arquitectura, estado y preparación.
- **Verificación.** 110 pruebas en 19 archivos, Prettier, git diff --check y compilación para Pages correctos. [Gestos táctiles, ratón y persistencia en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 8b6dca2. Pendiente comprobar en Safari real.

## 2026-12-21 · Orden manual en Inicio

- **Objetivo.** Permitir elegir la posición de cada categoría activa desde el móvil sin interferir con el desplazamiento normal.
- **Cambios.** Dashboard, DashboardHeader, DashboardOrder, DashboardOrderService y dashboard.spec.ts. Vista compacta con arrastre, hueco de destino, flechas, cancelación y guardado explícito. Se guardan identificadores locales sin afectar a Drive ni al orden de Categorías. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Una ejecución de pruebas quedó bloqueada. Repetida por separado pasó las 110 pruebas en 19 archivos. Compilación para Pages, Prettier y git diff --check correctos. [Recorrido táctil en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 8b6dca2. Pendiente Safari en iPhone y revisión del propietario.

## 2026-12-18 · Lista móvil de Me deben

- **Objetivo.** Identificar deudas individuales sin abrir cada fila y distinguir las acciones de cada anotación.
- **Cambios.** Receivables destaca el total y muestra inicial, fecha y concepto o recuento. ReceivableForm y ReceivableActions separan edición y acciones. ReceivableEditor en receivable.model.ts tipa el estado de edición. Sin cambios en IndexedDB. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** 109 pruebas, compilación para Pages, Prettier y git diff --check correctos. [Recorrido en Chrome](RELEASE_READINESS.md). El paquete de la ruta pasa de 16,15 a 19,79 kB.
- **Estado.** Local sobre 973fc95. Pendientes Safari y revisión del propietario.

## 2026-12-18 · Botón compacto de Me deben

- **Corrección.** En dashboard-header.css, el acceso heredaba flex: 1 de los filtros. Se acotaron los selectores y se recuperó el espaciado para pantallas estrechas. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Compilación para Pages, Prettier, git diff --check y [mediciones en Chrome](RELEASE_READINESS.md) correctas. Misma pestaña al entrar y salir.
- **Estado.** Local sobre 805fb6f. Pendiente Safari real.

## 2026-12-18 · Me deben en la misma pestaña

- **Objetivo.** Evitar aperturas independientes al ir y volver de Me deben.
- **Cambios.** dashboard-header.html y receivables.html usan botones con RouterLink. dashboard.spec.ts identifica los filtros por aria-pressed. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Compilación para Pages y 109 pruebas correctas. [Chrome táctil](RELEASE_READINESS.md) conservó el identificador de la pestaña en ambas direcciones.
- **Estado.** Local sobre 805fb6f. El síntoma original no se reprodujo en Chrome. Pendiente comprobar en el entorno del propietario.

## 2026-12-18 · Ancho de la fecha en Me deben

- **Objetivo.** Alinear Fecha con los demás campos de alta y edición en móvil manteniendo el selector nativo.
- **Cambios.** receivables.html calcula las columnas por espacio disponible. styles.css normaliza la apariencia de fechas en iOS, también en registros. app-shell.html y app-shell.css aplican a la barra lateral el mismo límite de ancho que a las confirmaciones. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Compilación local para Pages, Prettier y git diff --check correctos. Una ejecución de pruebas quedó bloqueada. La ejecución final completó 109 pruebas en 19 archivos. [Mediciones y flujos en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 805fb6f. Falta confirmar el problema original en iPhone. Queda para después la revisión general de Me deben.

## 2026-12-18 · Avisos de compilación y formato

- **Objetivo.** Resolver el exceso de 37,36 kB sobre el presupuesto inicial y los avisos de formato.
- **Cambios.** AppShell, navegación, CategoryLink y las vistas de Inicio, Categorías, Me deben y Ajustes usan LucideDynamicIcon y los 17 iconos de core/models/icons.ts. scripts/generate-icons.mjs extrae los datos de la dependencia instalada. .gitattributes fija LF para fuentes, scripts y documentos de docs. Prettier ajustó category-data.service.ts y demo-data.mock.ts. Actualizados arquitectura, estado y preparación.
- **Decisión.** Compartir el renderizado conserva los dibujos y el umbral de 500 kB. El paquete inicial pasa de 537,36 a 487,10 kB y la transferencia estimada de 142,59 a 141,33 kB.
- **Verificación.** 109 pruebas, TypeScript, Prettier y tres compilaciones correctas. [Pruebas de consola y uso sin conexión](RELEASE_READINESS.md).
- **Estado.** Local sobre b9afb57. Pendientes Safari real y la revisión específica del campo Fecha de Me deben.

## 2026-12-18 · Coherencia visual en móvil

- **Objetivo.** Revisar ocho vistas y resolver diferencias entre enlaces, botones, formularios y totales. Con texto ampliado había desbordamientos en varias tarjetas y acciones.
- **Cambios.** CategoryLink compartido por DashboardOverview y Categories. AppShell, Button, Card, PageHeader, CategoryMargin, ProgressBar y styles.css adaptan márgenes, texto y movimiento. Ajustados el detalle, los totales, Historial, los formularios de categoría y registro y los enlaces de Ajustes. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Nueva prueba de navegación desde Inicio. Pasaron 109 pruebas, Prettier y compilación con aviso de tamaño. [Resultados](RELEASE_READINESS.md). Comparativa local con datos ficticios en .chatgpt/capturas/revision-visual.html.
- **Estado.** Local sobre 0f2b826. Pendiente Safari real. La revisión específica de Me deben y las demás propuestas posteriores se mantienen separadas.

## 2026-12-18 · Ajustes y Google Drive en móvil

- **Objetivo.** Reducir desplazamientos, separar las acciones de cuenta y destacar los efectos de la restauración.
- **Cambios.** Settings usa SettingsAppearance y SettingsSection. SettingsBackup, BackupConnection, BackupHistory y BackupPreview diferencian cuenta, última copia, versiones anteriores y revisión. SettingsCredits y Button permiten ajustar el texto. Se mantienen los servicios y el formato de copia. Actualizados producto, arquitectura, guía de Drive, estado y preparación.
- **Comprobaciones.** Nuevas pruebas de BackupPreview para versiones antiguas y actuales. Se corrigieron desbordamientos con texto ampliado. Pasaron 108 pruebas, Prettier y compilación con aviso de tamaño. [Mediciones y flujos con Drive simulado](RELEASE_READINESS.md).
- **Estado.** Local sobre 97790f6. Pendientes Safari y Drive real. Se mantienen las propuestas para después del rediseño.

## 2026-12-18 · Primera categoría, pantallas vacías y carga

- **Objetivo.** Simplificar el primer registro y explicar qué hacer cuando no hay datos. El alta siempre empezaba en euros y el cero del límite era solo un ejemplo.
- **Cambios.** DashboardStart enlaza con Categories y CategoryForm con tipo inicial, límite cero editable y vuelta a Inicio. CategoryIconPicker conserva las diez opciones. EmptyState se comparte entre Inicio, Avisos, Categorías, detalle e Historial. styles.css reúne el indicador de carga, también aplicado al mensaje de Me deben. Actualizados producto, revisión de Inicio, arquitectura, estado y preparación.
- **Verificación.** Corregida una prueba que leía Inicio antes de completar la carga y un desbordamiento con texto ampliado. Pasaron 106 pruebas, Prettier y compilación con aviso de tamaño. [Pruebas de interfaz](RELEASE_READINESS.md).
- **Estado.** Solo en local sobre af3f3c8. Pendiente Safari real. Las propuestas posteriores al rediseño siguen sin abordar.

## 2026-12-18 · Confirmaciones, Deshacer y errores de carga

- **Objetivo.** Evitar el salto de 44 px al sumar una unidad y unificar los reintentos.
- **Cambios.** ConfirmationBadge admite avisos flotantes y acciones proyectadas. EntryConfirmation se reutiliza por pantalla en Dashboard e History. Simplificados Categories, Receivables y EntrySummary. AppShell comparte los márgenes de navegación. LoadError reúne el mensaje y el reintento de cuatro pantallas. Se mantienen los errores de campo y los mensajes de Drive. Actualizados producto, arquitectura, estado y preparación.
- **Comprobaciones.** Ajustadas las pruebas de confirmación y añadido el caso de dos +1 y un único Deshacer. Tras bloquearse Vitest con dos trabajadores, pasaron 105 pruebas con uno. Prettier y compilación correctos con aviso de tamaño. Se corrigió el desbordamiento al ampliar el texto. [Mediciones en Chrome](RELEASE_READINESS.md).
- **Estado.** Solo en local sobre 49f6482. Falta Safari real. Las propuestas posteriores al rediseño quedan anotadas en [estado](PROJECT_STATUS.md), sin implementar.

## 2026-12-18 · Navegación inferior y respuesta al pulsar

- **Objetivo.** Continuar la revisión de diseño. Al cambiar desde Ajustes, Categorías heredaba parte del desplazamiento anterior.
- **Cambios.** app.config.ts habilita la gestión de desplazamiento de Angular. AppShell destaca el icono activo, elimina el desenfoque y permite volver arriba al repetir pestaña. Button y styles.css limitan las transiciones y dan respuesta a la pulsación. Con texto ampliado se evitan desalineaciones mostrando solo etiquetas en dos filas. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Nueva prueba en app.spec.ts. Pasaron 104 pruebas, Prettier y compilación con aviso de tamaño. [Pruebas en Chrome y medidas](RELEASE_READINESS.md).
- **Estado.** Local sobre 883d759. Pendiente comprobar gestos, área segura y teclado en iPhone.

## 2026-12-18 · Registro móvil de gastos y consumos

- **Objetivo.** Continuar la revisión móvil. La fecha quedaba plegada junto a la nota y el navegador interpretaba los decimales.
- **Cambios.** EntryForm muestra Hoy, Ayer y el calendario, destaca el importe y amplía Guardar. EntryDraft y EntryDataService admiten texto decimal. money.ts y Receivables comparten el formato de edición. Sin cambios en los datos almacenados. Actualizados producto, arquitectura, estado y preparación.
- **Verificación.** Dos pruebas nuevas en data.integration.spec.ts, 103 pruebas correctas y compilación con aviso de tamaño. [Resultados del alta y la corrección en Chrome](RELEASE_READINESS.md).
- **Estado.** Local sobre 4bb5930. Pendiente validar Safari y teclado desde el icono del iPhone.

## 2026-12-18 · Revisión móvil de Categorías, detalle, Historial, Me deben y Ajustes

- **Objetivo.** Continuar la revisión de Inicio. El formulario ocultaba la lista de categorías, se repetían fechas y Restablecer junto a Drive resultaba ambiguo.
- **Cambios.** AppShell, Dashboard y PageHeader comparten criterios de cabecera y tamaño táctil. Categories abre CategoryForm al crear o editar y en la primera visita sin categorías. CategoryDetail prioriza movimientos sobre CategoryTrend. History agrupa por día con prueba de regresión. Receivables distingue deudas y personas. Settings reúne las opciones de apariencia. Actualizados producto, arquitectura, estado y preparación. Sin migraciones ni dependencias.
- **Verificación.** Pasaron 101 pruebas y la compilación con aviso de tamaño. [Mediciones y flujos en Chrome](RELEASE_READINESS.md). Comparativa local con diez capturas ficticias en .chatgpt/capturas/pantallas-comparativa.html.
- **Estado.** Solo en local sobre ccb4451. Pendientes revisión del propietario y Safari en iPhone.

## 2026-12-18 · Revisión móvil de Inicio

- **Objetivo y hallazgos.** El margen requería abrir el resumen, había dos cabeceras en móvil y Me deben quedaba al final. Se estudiaron referencias y se compararon capturas con la misma muestra. [Auditoría, decisiones y pendientes](INICIO_MOVIL.md).
- **Cambios.** Dashboard, DashboardHeader y DashboardOverview presentan una sola cabecera, filtros, margen y acciones contextualizadas. Ajustados AppShell, título de ruta, Button, CategoryMargin y pruebas del panel. Sin cambios en datos ni dependencias. Se actualizaron producto, arquitectura, estado y preparación.
- **Pruebas.** Se corrigieron columnas demasiado estrechas y solapamientos al ampliar texto. Pasaron 100 pruebas, build con aviso de tamaño y comprobaciones de interacción en Chrome. [Resultados](RELEASE_READINESS.md).
- **Estado.** Local, sin publicar. Pendiente validar en Safari y con VoiceOver. Las propuestas posteriores de la auditoría no se han implementado.

## 2026-12-18 · Comprobación de la versión publicada

- **Objetivo y resultado.** El despliegue estaba en curso al consultar Pages. Tras finalizar se verificaron los gestos y la persistencia de los totales en un perfil temporal de Chrome con datos ficticios. El primer sondeo del formulario fue prematuro. Tras esperar a que cargara se completó el recorrido. [Evidencia](RELEASE_READINESS.md).
- **Archivos y estado.** PROJECT_STATUS, RELEASE_READINESS y este historial. Sin cambios en la aplicación. La revisión 424c951 está publicada. Pendientes Safari en iPhone y Drive real.

## 2026-12-18 · Escala y gestos en móvil

- **Objetivo y cambios.** En src/styles.css se limita el zoom táctil mediante CSS y se sube el mínimo de los campos de 14 a 16 px para reducir ampliaciones al enfocarlos. Se preserva el desplazamiento. Actualizados producto, arquitectura, estado y preparación.
- **Decisión.** Los navegadores pueden ignorar restricciones del viewport. Se aplica la regla según el puntero principal y la ausencia de hover. Afecta también a tabletas táctiles y limita la ampliación por gesto para personas con baja visión.
- **Pruebas y estado.** 99 pruebas, formato y build de Pages correctos con aviso de tamaño. [Comparación en Chrome](RELEASE_READINESS.md). Solo local. Pendiente comprobar en Safari y desde el icono del iPhone.

## 2026-12-18 · Acciones y avisos de categorías

- **Problema y cambios.** En categories.html, Guardar cambios y Cancelar estaban pegados y desalineados. Ahora comparten una fila flexible con separación y el signo + queda para crear. En category-margin.ts se evita repetir límite en las etiquetas compactas de Inicio y detalle, incluso al alcanzar el 100 %. Se actualizaron producto, estado y preparación.
- **Verificación.** Pasaron 99 pruebas y el build de Pages con aviso de tamaño. [Chrome en tres anchos y avisos de límite](RELEASE_READINESS.md).
- **Estado.** Local. Pendiente comprobar en Safari.

## 2026-12-18 · Total del periodo y Hoy opcional por categoría

- **Decisión.** Inicio prioriza el acumulado del periodo. En categorías semanales o mensuales de ambos tipos se puede añadir el total diario al crear o editar. Se eligió desactivarlo por defecto, incluidas las categorías existentes. Las diarias lo muestran una sola vez. Se cambió el encabezado de Hoy a Inicio.
- **Archivos.** Modelo category-data, formulario categories, dashboard, componente DashboardTotal, lector backup y pruebas de Inicio y copias. Actualizados README, producto, arquitectura, estado y preparación. Sin migración.
- **Resultados.** Las copias anteriores carecían del campo opcional. Se admiten y se rechazan valores que no sean booleanos. Pasaron 99 pruebas, la compilación para Pages con aviso de tamaño y la [revisión en Chrome](RELEASE_READINESS.md).
- **Estado.** Local. Pendientes iPhone y Drive real.

## 2026-12-18 · Gastos de otros días visibles en Inicio

- **Problema.** En categorías sin límite los gastos de días anteriores aparecían en Historial, pero la tarjeta solo mostraba el total de hoy. Se reprodujo el comportamiento con decimales.
- **Decisión y archivos.** En `dashboard.html` se etiqueta Hoy y se muestra el acumulado monetario semanal o mensual ya calculado. En `entry-confirmation.ts` se indican importe, fecha y, cuando corresponde, que queda fuera del periodo. Sin cambios de persistencia. Se añadieron pruebas en `dashboard.spec.ts` y se actualizaron producto, arquitectura, estado y preparación.
- **Verificación.** Tras ajustar la carga diferida y la espera de los datos en las nuevas pruebas, pasaron 97 pruebas y la compilación para Pages con aviso de tamaño. [Comprobaciones en Chrome](RELEASE_READINESS.md).
- **Estado.** Solo local. Pendiente confirmar en el iPhone y tratar el zoom por separado.

## 2026-12-18 · Lectura en bloque de los registros de Inicio

- **Objetivo y decisión.** Reducir la espera al volver a Inicio. El propietario indica que funciona bien sin ahorro de batería. Se mantiene la interfaz y se aplazan la investigación del gasto y el zoom.
- **Archivos.** En `entry-data.service.ts` se filtra después de leer el intervalo indexado y se omite la transacción sin categorías. En `data.integration.spec.ts` se comprueban periodos distintos en una consulta y el caso vacío. Actualizados arquitectura, estado y preparación.
- **Resultados.** Con 3.000 registros la mediana bajó de 694 a 129 ms en Chrome. La primera suite quedó bloqueada. Pasaron 95 pruebas al limitar los procesos a dos y compiló Pages con aviso de tamaño. [Mediciones y límites](RELEASE_READINESS.md).
- **Estado.** Solo en local. Pendiente validar la mejora en iPhone con y sin ahorro de batería.

## 2026-12-17 · Conexión directa y cuenta de Drive recordada

- **Objetivo.** Eliminar el clic de preparación y conservar la conexión al salir de Ajustes. Antes se destruía el servicio al cambiar de pantalla.
- **Cambios.** SettingsBackup y BackupConnection usan los servicios de Drive en la raíz de Angular. DriveAuthService separa caducidad y desconexión. El modelo OAuth admite sugerir el correo confirmado al renovar. Se actualizan pruebas, privacidad, producto, arquitectura, guía de Drive, estado y preparación.
- **Decisión.** Se guarda el correo en este navegador hasta desconectar u olvidar la cuenta. El token temporal permanece en memoria. Si el navegador bloquea la ventana tras cargar Google, se indica cómo reintentar.
- **Verificación y estado.** 94 pruebas correctas, build de Pages con aviso de tamaño y Chrome con Google simulado. [Evidencia](RELEASE_READINESS.md). Solo local. Pendiente Safari y autorización real.

## 2026-12-17 · Copias manuales y opcionales en Ajustes

- **Decisión y alcance.** El propietario descartó la bienvenida, las copias automáticas, los recordatorios y el borrado programado. Se retiró ese trabajo experimental antes de publicar. Se mantiene la entrada directa a Inicio, el esquema IndexedDB v4 y la restauración manual sin fusión entre dispositivos.
- **Cambios.** En `features/settings/`, la tarjeta de copias usa componentes de conexión, historial y vista previa. `DriveBackupService` coordina las acciones y `DriveService` devuelve el ID tras verificar la copia. La política de privacidad explica el identificador de referencia local. Se ajustaron pruebas, README, guía de Drive, producto, arquitectura, estado y preparación.
- **Problemas y comprobaciones.** Una copia nueva de otro dispositivo podía pasar inadvertida. La app ahora interrumpe ese intento de guardado para que se revise la versión. En Chrome con Google simulado se probó la apertura sin Google, la autorización voluntaria, el guardado, el conflicto, la cancelación, la recuperación y la desconexión. Pasaron 92 pruebas en 17 archivos y la compilación para Pages con aviso de tamaño. [Detalles](RELEASE_READINESS.md).
- **Estado.** Implementación local. El propietario confirma que OAuth está publicado. Quedan la prueba con una cuenta de Google y Safari en iPhone. Sin commit ni despliegue.

## 2026-12-16 · Configuración del cliente web de Google para Pages

- **Objetivo y cambios.** El propietario facilitó el identificador público y autorizó el commit y el despliegue de la aplicación completa, incluido `43cd3ba`. Se configuró `DRIVE_CLIENT_ID` en `drive-auth.service.ts` y se actualizaron README, guía de Drive, producto, arquitectura, estado y preparación. No se añadieron secretos ni permisos de Google.
- **Comprobaciones.** Pasaron 88 pruebas en 16 archivos y el build de Pages con aviso de 9,06 kB. La salida contiene el identificador en un paquete JavaScript y los índices de presentación, privacidad y términos.
- **Publicación.** El push a `master` incluyó `43cd3ba` y `bb941a6`. El [despliegue de GitHub Pages](https://github.com/vicnx/margen/actions/runs/49747792926) terminó correctamente. Inicio, presentación, privacidad, términos y el paquete de Ajustes respondieron HTTP 200 con el contenido esperado. Se actualizó el estado y la evidencia de preparación. La activación en Google Cloud, el consentimiento, la prueba real de Drive y Safari siguen pendientes.

## 2026-12-16 · Revisión previa al commit local

- **Alcance.** Agrupar los cambios pendientes desde `41ce006` por petición del propietario. Incluye la PWA, mascotas, mejoras de registros, Me deben, Drive, páginas públicas y consolidación de documentación. No se solicitó publicar.
- **Protección.** Se revisaron las rutas, dependencias modificadas, metadatos de las mascotas y posibles credenciales del árbol candidato y la compilación local. Las coincidencias fueron valores de prueba y referencias a paquetes. Se ampliaron las exclusiones de `.gitignore` para credenciales y copias. Se sustituyeron los ejemplos de deudas en `receivable-groups.spec.ts`, el estado y este historial por referencias genéricas.
- **Resultados y pendientes.** Pasaron 88 pruebas en 16 archivos tras anonimizar los ejemplos. Para la aplicación se mantiene la comprobación anterior del build de Pages. El cliente de Google sigue sin configurar. Antes de publicar hay que valorar la ausencia temporal de copias externas, completar OAuth y comprobar Safari. Sin push ni despliegue.

## 2026-12-16 · Páginas públicas para Google OAuth

- **Objetivo y cambios.** Preparar la apertura de Drive a cuentas externas. Se añadieron `public/{about,privacy,terms}/index.html`, `public/information.css`, enlaces en las plantillas de créditos y copias de Ajustes y reglas en `ngsw-config.json`. Se usó el contacto público aprobado de Xente. Se actualizaron producto, arquitectura, guía de Drive, estado y preparación. La guía separa los proyectos de desarrollo y producción.
- **Problema y verificación.** La navegación inicial con el worker activo devolvía Inicio. Tras corregir las exclusiones relativas al ámbito, Chrome a 390 px abrió los tres directorios en línea y los índices precargados sin servicio de red. Pasaron 88 pruebas y el build Pages con aviso de 9,06 kB. [Evidencia](RELEASE_READINESS.md).
- **Estado.** Páginas listas localmente. Faltan revisión para publicación, despliegue, comprobación del dominio y activación OAuth. La integración con Drive real y Safari sigue pendiente.

## 2026-12-16 · Google Drive en Ajustes · Pendiente de activación

- **Objetivo.** Por solicitud del propietario se priorizó Drive y se retiró la copia por archivos. Se consultó MotorLog sin modificarlo ni reutilizar sus credenciales. La integración es opcional, con versiones manuales y sin sincronización automática.
- **Archivos y decisiones.** `core/models/drive.model.ts`, servicios de Drive y autorización, `drive.service.spec.ts`, `settings-backup.ts` y su plantilla. Permiso limitado a datos de aplicación, sesión en memoria, verificación tras guardar y vista previa antes de sustituir IndexedDB. Se conservan el esquema interno y la transacción de recuperación. Se actualizaron README, producto, arquitectura, estado, preparación y [guía de Google](GOOGLE_DRIVE.md).
- **Problemas y comprobaciones.** Vitest quedó detenido en el entorno aislado. Fuera de él pasaron las 88 pruebas de 16 archivos. TypeScript de aplicación y pruebas y build Pages correctos con aviso de 8,97 kB. Tras corregir la carga de la simulación en Chrome se comprobó el flujo a 390 px con datos ficticios y HTTPS externo bloqueado. [Evidencia](RELEASE_READINESS.md).
- **Estado parcial.** Sin identificador público configurado, la versión local solo conserva los datos en el navegador. Faltan la configuración del cliente web, el consentimiento, la recuperación real entre perfiles y Safari de iPhone. No se ha desplegado. Conservar los archivos anteriores hasta comprobar la migración.

## 2026-12-16 · M-004 · Recuperación de copias entre perfiles

- **Objetivo y alcance.** Iniciar las mejoras por la preparación para uso diario. Se utilizó la compilación local existente de M-005 con datos ficticios. Se actualizaron `docs/RELEASE_READINESS.md`, `docs/PROJECT_STATUS.md` y este historial. Sin cambios en la aplicación ni publicación.
- **Problemas y comprobaciones.** Chrome requirió ejecución fuera del entorno aislado. La primera automatización no detectó una nueva descarga en el segundo perfil. Al separar las descargas por carpeta y simular la interacción del usuario, pasó la recuperación v2 desde disco en un perfil vacío y la restauración v1 conservó mascota y deudas. [Evidencia](RELEASE_READINESS.md).
- **Estado parcial.** Faltan una compilación de producción con el worker accesible por HTTPS, el checklist en Safari de iPhone y una copia verificada del origen definitivo. Las mejoras de interfaz siguen como propuestas.

## 2026-12-08 · M-005 · Tarjeta de acceso y desglose por persona

- **Objetivo y cambios.** Dar menos protagonismo al acceso de Me deben y ver juntas las deudas de una persona. Inicio muestra una tarjeta debajo de las categorías. Las listas pendientes y cobradas muestran el subtotal por nombre y despliegan los importes, conceptos, fechas y acciones de cada anotación.
- **Archivos y decisiones.** Inicio, pantalla de deudas, modelo de presentación y utilidad de agrupación con sus pruebas. Los nombres se agrupan omitiendo diferencias de mayúsculas y espacios y preservando las tildes. IndexedDB y las copias siguen registrando cada deuda por separado.
- **Comprobaciones y estado.** Pasaron 81 tests en 15 archivos, TypeScript y el build para GitHub Pages con aviso de 9,16 kB sobre el presupuesto inicial. En Chrome se comprobó el subtotal de dos anotaciones y su actualización al cobrar y reabrir una de ellas. Capturas móviles en `.chatgpt/capturas/`. Falta el checklist en Safari de iPhone.

## 2026-12-08 · M-005 · Me deben

- **Objetivo y cambios.** Añadir un acceso discreto en Inicio para anotar deudas en euros, consultar el total, editarlas, eliminarlas con confirmación, cobrarlas y volver a pendiente. Las cobradas se muestran en un grupo plegado. La mascota elegida acompaña el estado vacío y las confirmaciones.
- **Archivos y decisiones.** `features/receivables/`, acceso en Inicio y ruta bajo demanda, modelo y servicio de deudas, migración IndexedDB v4, validador y restauración de copias y vista previa en Ajustes. Se guardan céntimos enteros y se suman con `BigInt`. El JSON v2 sustituye las deudas en la misma transacción que el resto de datos. El JSON v1 conserva las deudas locales.
- **Problemas y comprobaciones.** Pasaron 79 tests en 14 archivos, TypeScript y ambas compilaciones de producción, con aviso de 1,62 kB de presupuesto inicial. Chrome validó la actualización, la migración, el flujo offline, la restauración v1 y v2, las apariencias y el diseño adaptable. [Evidencia y checklist](RELEASE_READINESS.md#revalidación-con-m-005).
- **Estado y pendientes.** Implementada y comprobada en el entorno local y en Chrome. Queda por completar el checklist de Safari en iPhone. No se publicó la revisión.

## 2026-12-08 · Consolidación de la documentación

- **Objetivo y cambios.** Reducir de diez a cinco Markdown. Producto incorpora diseño. Arquitectura incorpora el modelo de datos y el registro de decisiones. Estado incorpora el trabajo pendiente. El informe de preparación incorpora el checklist de Safari.
- **Archivos y decisiones.** Se actualizaron los cinco documentos, sus referencias en `AGENTS.md` y el exportador. Se conservaron las dos imágenes que usa el README público.
- **Problemas y comprobaciones.** Se corrigieron los enlaces a los documentos integrados y se verificó la regeneración de los tres adjuntos y su exclusión de Git. La aplicación no cambió.
- **Estado y pendientes.** Consolidación completada. Sigue pendiente la validación en Safari en un iPhone real.

## 2026-12-08 · Transferencia a ChatGPT fuera de Git

- **Objetivo y cambios.** Mantener los adjuntos y las capturas de transferencia en `.chatgpt/`. El generador reúne la documentación técnica vigente sin depender de un documento de contexto aparte en `docs/`.
- **Archivos y decisiones.** `AGENTS.md`, `README.md`, `scripts/export-chatgpt-context.mjs`, estado del proyecto e informe M-004. Se conservan en el repositorio las fuentes de uso del proyecto, como el informe, el checklist de Safari y las imágenes que usa el README.
- **Problemas y comprobaciones.** Había un documento de contexto dedicado a ChatGPT en `docs/`. Verificada la regeneración de los tres adjuntos y la exclusión de Git de todos los materiales de transferencia. No hubo cambios en la aplicación.
- **Estado y pendientes.** Organización completada. Continúa pendiente la validación en Safari en un iPhone real.

## 2026-12-08 · M-004 · Auditoría y preparación para el uso real

- **Objetivo y cambios.** Auditar el proyecto completo con datos ficticios. Se corrigieron la omisión de mascota en el JSON (M-003) y el contraste del indicador de aviso en Light.
- **Archivos y decisiones.** Modelo, validador, servicio e interfaz de copias, servicio de mascota, pruebas de copias e integración y `src/styles.css`. Se mantiene el formato v1 con mascota opcional y se conserva la mascota local al restaurar copias antiguas.
- **Problemas y comprobaciones.** Pasaron 74 pruebas con dos hilos tras el fallo de arranque del modo predeterminado de Vitest. TypeScript, Prettier de código modificado y ambos builds pasaron. Chrome comprobó la actualización, persistencia, corrección offline, copias, diseño adaptable y paginación. Sigue el aviso de presupuesto inicial. La auditoría de dependencias de producción devolvió cero avisos. [Informe](RELEASE_READINESS.md).
- **Estado y pendientes.** Preparada con condiciones. M-001 validada en escritorio y abierta para Safari en iPhone. M-003 resuelta en local. El alcance original de M-002 no está disponible. Quedan la prueba de iPhone y la comprobación previa de una copia externa. No se publicó la revisión.

## 2026-12-04 · M-001 · Consolidación y validación de la PWA

- **Objetivo y cambios.** Validar la configuración local de la PWA, su compatibilidad con `/margen/`, el arranque offline, las actualizaciones y la persistencia. Se mantuvo la configuración de aplicación existente y se documentó el requisito de completar la precarga inicial. No se detectaron defectos de configuración que requirieran cambios de código.
- **Archivos y decisiones.** `PWA_VALIDATION.md`, `PROJECT_STATUS.md`, `ROADMAP.md`, `ARCHITECTURE.md`, `PRODUCT.md`, `CHATGPT_CONTEXT.md` y este registro. Se regeneraron los tres adjuntos. Se mantuvo la actualización del worker mediante recarga, sin activación forzada sobre una sesión abierta.
- **Problemas y comprobaciones.** El intento inicial de Vitest agotó el tiempo al arrancar procesos. La suite completa pasó con una configuración temporal de dos hilos (**71 tests, 14 archivos**). `npm run build:pages` pasó con un aviso de 47 bytes sobre el presupuesto inicial. Se verificaron 33 recursos precargados con sus hashes en dos compilaciones, así como el manifiesto, los iconos y el ámbito. Chrome verificó instalabilidad y, con el servidor inaccesible, recarga, navegación por todas las pantallas, el formulario diferido de registro y persistencia de tema y datos. En el mismo origen, la sesión conservó la primera versión hasta recargar. Tras adoptar la segunda versión, las tres tablas de IndexedDB coincidieron con las originales y la aplicación volvió a cargar offline.
- **Estado y pendientes.** Validación de escritorio completada. M-001 sigue abierta para [Safari en iPhone](RELEASE_READINESS.md#checklist-de-safari-en-iphone). No se publicó ninguna compilación durante la tarea.

## 2026-12-04 · Sincronización de contexto entre ChatGPT y Codex

- **Objetivo, cambios y decisiones.** Establecer un registro permanente y preparar tres archivos autónomos para transferencia manual. El conocimiento se actualiza en `docs/` y se exporta a `.chatgpt/`, excluida de Git. Esto incorpora la transferencia manual de la última solicitud al sistema de documentación compartida.
- **Archivos.** `AGENTS.md`, `.gitignore`, `README.md`, `scripts/export-chatgpt-context.mjs`, los documentos Markdown de `docs/` y los tres adjuntos generados en `.chatgpt/`.
- **Problemas y desviaciones.** El estado previo atribuía el uso sin conexión a la app disponible. La configuración del worker y las mascotas solo constan en cambios locales previos. Se corrigió su alcance documental. El detalle de las conversaciones anteriores no está disponible en esta sesión. El apartado de reconstrucción recoge los límites de la evidencia.
- **Comprobaciones.** Historial y diffs de Git contrastados con el código. GitHub Actions consultado por SHA para recuperar los resultados de despliegue. Sintaxis del generador, regeneración de los tres adjuntos, referencias Markdown, cobertura de los 25 commits y exclusión de `.chatgpt/` verificados. Las pruebas de aplicación y la compilación quedaron fuera de esta tarea documental.
- **Estado y pendientes.** Tarea documental completada. Las verificaciones de PWA y mascotas siguen registradas como trabajo previo en [el estado actual](PROJECT_STATUS.md).

## 2026-12-04 · Implementaciones locales anteriores observadas

La fecha corresponde a la observación. La fecha de implementación, el encargo original y sus desviaciones no se pudieron reconstruir para estas dos líneas de trabajo.

- **Instalación y uso sin conexión.** Sobre los metadatos de instalación existentes se añade el worker de Angular para producción y la precarga de recursos. Archivos `angular.json`, `package.json`, `ngsw-config.json`, `public/manifest.webmanifest`, `src/index.html` y `src/app/app.config.ts`. La inspección confirma la configuración. Quedan sin verificar la instalación y la reapertura sin red con la base `/margen/`. Estado local, con verificación pendiente.
- **Mascotas.** El selector local ofrece Miga, Tiza y Nimbo, guarda la elección con su acento y muestra el personaje en confirmaciones y barras de margen. Archivos `public/mascots/`, `src/app/core/services/mascot.service.ts`, `src/app/core/services/margen-database.ts`, `src/app/features/settings/settings.*` y `src/app/shared/ui/`. La inspección confirma la transacción y una nueva prueba para su recuperación ante fallos. No hay resultado de ejecución disponible. La copia JSON sigue incluyendo solo tema y acento. Estado local, con la suite y la revisión visual pendientes.

## Reconstrucción del historial disponible

Incluye los 25 commits alcanzables en la historia local, desde `6b7dbd5` hasta `41ce006`. Los objetivos se reconstruyeron a partir de los mensajes, los diffs y la documentación de su momento. Salvo donde se identifica evidencia adicional, no se recuperaron el encargo literal, la aprobación de alternativas, las desviaciones, el detalle de incidencias durante el trabajo, las pruebas manuales ni los pendientes originales. «Versionado» describe la presencia del cambio en Git. La presencia de un archivo de prueba solo acredita cobertura declarada. Las referencias de CI corresponden al SHA indicado en cada enlace.

### 2026-12-02 · Copias JSON con validación y restauración (`41ce006`)

- **Objetivo y cambios.** Añadir traslado de datos entre navegadores. Ajustes incorpora exportación, lectura, vista previa y confirmación. La restauración sustituye los datos mediante una transacción y permite preservar la apariencia local.
- **Archivos y decisiones.** `settings-backup.*`, `backup.service.ts`, `backup.model.ts`, `backup.ts` y `DATA_MODEL.md`. Se usa un formato v1 independiente del esquema IndexedDB. Se rechazan archivos incompatibles, IDs duplicados y referencias ausentes.
- **Verificación, estado y pendientes.** Cobertura de validación y de integración. Pruebas, compilación y publicación correctas en el [flujo n.º 11](https://github.com/vicnx/margen/actions/runs/46866658381). Versionado. Pendientes específicos sin constancia.

### 2026-12-02 · Gráfica de periodos completos (`4b10041`)

- **Objetivo y cambios.** Comparar los seis periodos completos más recientes en el detalle, con la frecuencia vigente y un indicador para los periodos sin registros compatibles.
- **Archivos y decisiones.** `category-trend.*`, `category-detail.*`, `category-history.ts` y `category-history.spec.ts`. Se separó la vista de la agregación y se excluyó el periodo en curso.
- **Verificación, estado y pendientes.** Pruebas de agregación incorporadas. Sin ejecución de CI directa por `push` localizada para este SHA. La suite pasó después en `41ce006`, que incluye el cambio. Versionado. Pendientes específicos sin constancia.

### 2026-12-02 · Formato con Prettier (`e516145`)

- **Objetivo y cambios.** Aplicar la configuración existente a archivos de la aplicación y sus pruebas en un paso dedicado. El cambio afectó 63 archivos, entre ellos `app.routes.ts`, `category-data.service.ts`, `history.spec.ts` y `ROADMAP.md`.
- **Decisiones, verificación y estado.** Se registró el formato como bloque de mantenimiento. [Flujo n.º 10](https://github.com/vicnx/margen/actions/runs/46862388074) correcto. Versionado. Incidencias y pendientes específicos sin constancia.

### 2026-12-02 · Consultas acotadas y paginación (`2dd0ea2`)

- **Objetivo y cambios.** Reducir lecturas en Inicio y cargar Historial por tandas de 30. Se separó la carga de los datos de demostración de sus fixtures.
- **Archivos, decisiones y problema.** `margen-database.ts`, `entry-data.service.ts`, `dashboard.ts`, `history.ts`, `demo-data.loader.local.ts` y `DATA_MODEL.md`. Se añadieron índices por categoría y fecha, y un cursor de fecha e identificador, para evitar lecturas completas en esas pantallas.
- **Verificación, estado y pendientes.** Pruebas de integración y paginación incorporadas. [Flujo n.º 9](https://github.com/vicnx/margen/actions/runs/46861409434) correcto. Versionado. No se recuperaron mediciones de rendimiento ni pendientes específicos.

### 2026-12-02 · README y capturas móviles (`780f390`)

- **Objetivo y cambios.** Explicar el flujo de uso y mostrar Inicio y el detalle en móvil. Se editó `README.md` y se añadieron `docs/capturas/inicio.png` y `docs/capturas/historial.png`.
- **Decisiones, verificación y estado.** Se usaron dos pantallas representativas para ilustrar el producto. [Flujo n.º 8](https://github.com/vicnx/margen/actions/runs/46859248899) correcto. Las capturas son evidencia visual histórica. Versionado. Incidencias y pendientes específicos sin constancia.

### 2026-12-02 · Contraste de botones y enlaces (`798538f`)

- **Objetivo y cambios.** Mejorar la legibilidad con los acentos afectados. Se ajustaron los tonos de enlaces en Light, el fondo sólido y la variante al pasar el puntero.
- **Archivos, decisiones y problema.** `src/styles.css`, `shared/ui/button/`, `ARCHITECTURE.md` y `ROADMAP.md`. Se centralizaron los ajustes en variables semánticas para compartirlos entre componentes.
- **Verificación, estado y pendientes.** [Flujo n.º 7](https://github.com/vicnx/margen/actions/runs/46850737661) correcto. No se recuperaron mediciones de contraste. Versionado. Pendientes específicos sin constancia.

### 2026-12-02 · Cambio de día y recuperación de Historial (`8594bb5`)

- **Objetivo y cambios.** Refrescar el día al volver a la app y conservar el listado visible y las correcciones guardadas si falla su recarga, con opción de reintentar.
- **Archivos, decisiones y problema.** `local-day.service.ts`, `history.*` y `PRODUCT.md`. Se centralizó el refresco del día y se mantuvo el estado útil ante errores de lectura.
- **Verificación, estado y pendientes.** Se actualizaron `local-day.service.spec.ts` e `history.spec.ts`. Sin ejecución directa por `push` localizada. También quedó incluido en el flujo correcto de `798538f`. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Deshacer `+1` y conservar el foco (`dbc4b33`)

- **Objetivo y cambios.** Permitir revertir una unidad añadida por error y preservar el foco al operar con teclado. Se ofrece deshacer junto a la confirmación de la última alta rápida.
- **Archivos, decisiones y problema.** `dashboard.*`, `entry-data.service.ts`, `shared/ui/button/`, `entry-confirmation/` y `PRODUCT.md`. Se limita deshacer al registro rápido correspondiente y se mantiene el control accesible mientras se guarda.
- **Verificación, estado y pendientes.** Cobertura en el servicio de registros y la confirmación. [Flujo n.º 6](https://github.com/vicnx/margen/actions/runs/46756925566) correcto. Versionado. Prueba manual de teclado y pendientes específicos sin constancia.

### 2026-12-01 · Precisión decimal y avisos de margen (`3615ba0`)

- **Objetivo y cambios.** Evitar errores binarios en cantidades decimales y unificar la visualización y los avisos de los límites en Inicio y Detalle.
- **Archivos, decisiones y problema.** `decimal-amount.ts`, `entry-history.ts`, `category.model.ts`, `category-margin/` y `progress-bar/`. Se emplea cálculo decimal para la agregación y un criterio compartido para comparar con el umbral del 80 %.
- **Verificación, estado y pendientes.** Casos decimales y de límites en los archivos `*.spec.ts` de modelos e historial. Sin ejecución directa por `push` localizada. El cambio quedó incluido en el flujo correcto de `dbc4b33`. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Pruebas obligatorias antes de publicar (`2269e38`)

- **Objetivo y cambios.** Validar el proyecto antes de compilar para Pages. Se añadió `npm test -- --watch=false` a `.github/workflows/deploy.yml` y se documentó en `README.md`, `ARCHITECTURE.md` y `ROADMAP.md`.
- **Decisiones, verificación y estado.** Se colocó el paso antes de la compilación. Sin ejecución directa por `push` localizada. Se confirmó el paso de pruebas en el flujo posterior de `41ce006`. Versionado. Incidencias y pendientes específicos sin constancia.

### 2026-12-01 · Aplicar la apariencia al confirmar la transacción (`b4dc509`)

- **Objetivo y cambios.** Mantener tema y acento coherentes al iniciar y conservar la configuración previa ante fallos de persistencia.
- **Archivos, decisiones y problema.** `theme.service.ts`, `theme.service.spec.ts`, `app.config.ts` y `ARCHITECTURE.md`. Se aplican ambas opciones tras terminar la transacción y se difiere la retirada de la clave antigua hasta confirmar el acceso.
- **Verificación, estado y pendientes.** Pruebas de preferencias actualizadas. Sin ejecución directa por `push` localizada. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Icono compartido del menú y la pestaña (`95840a9`)

- **Objetivo y cambios.** Usar en el menú móvil y lateral el mismo icono de marca que el favicon.
- **Archivos, decisiones y problema.** `app-shell.html` y `app-shell.ts`. Se reutilizó el SVG de marca para corregir la divergencia entre menú y pestaña.
- **Verificación, estado y pendientes.** Cambio confirmado en el diff. Sin ejecución directa por `push` localizada. Versionado. Revisión visual y pendientes específicos sin constancia.

### 2026-12-01 · Confirmaciones, validación y recuperación (`29003c4`)

- **Objetivo y cambios.** Hacer visible el resultado de altas, correcciones, cambios de categoría y datos de prueba. Se añadieron errores junto al campo, confirmación de archivado dentro de la tarjeta y reintento de preferencias.
- **Archivos, decisiones y problema.** `confirmation-badge/`, `entry-confirmation/`, `categories.*`, `dashboard.*`, `history.*`, `theme.service.ts` y `PRODUCT.md`. Se situó el aviso cerca de la acción y se distinguiron los errores de campo mediante tipado específico.
- **Verificación, estado y pendientes.** Pruebas de tema y confirmaciones presentes. Sin ejecución directa por `push` localizada. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Agregación compartida de historial y periodos (`cf6ca95`)

- **Objetivo y cambios.** Unificar agrupaciones, claves de periodo y totales usados en Inicio y Detalle. Se extrajeron utilidades compartidas para calcular periodos y resúmenes.
- **Archivos, decisiones y problema.** `category-history.ts`, `entry-history.ts`, `category-progress.ts`, `category-detail.ts`, `dashboard.ts` y `DATA_MODEL.md`. Centralizar la lógica reduce el riesgo de asignar de forma distinta un mismo registro.
- **Verificación, estado y pendientes.** Pruebas de historial y progreso actualizadas. Sin ejecución directa por `push` localizada. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Recorte de la barra lateral (`cf33126`)

- **Objetivo y cambios.** Corregir el recorte lateral. En `src/styles.css` se usó `overflow-x: clip` para recortar el desbordamiento horizontal sin crear un contenedor de desplazamiento.
- **Verificación, estado y pendientes.** Cambio confirmado en el diff. Sin ejecución directa por `push` localizada. Versionado. Comprobación visual y pendientes específicos sin constancia.

### 2026-12-01 · Conversión a céntimos (`09e2a3f`)

- **Objetivo y cambios.** Validar importes y límites monetarios de forma coherente. Se extrajo la lógica a `money.ts` y se reutilizó en `entry-data.service.ts` y `categories.ts`.
- **Decisiones y problema.** Se mantiene la representación en céntimos enteros y se distingue el límite cero del importe de registro, que debe ser positivo.
- **Verificación, estado y pendientes.** `money.spec.ts` incorpora los casos de conversión. [Flujo n.º 5](https://github.com/vicnx/margen/actions/runs/46742031411) correcto. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Registro rápido y progreso por periodos (`8d9b2c9`)

- **Objetivo y cambios.** Centrar Inicio en los consumos del día, añadir el `+1`, el detalle con historial desplegable, los límites por periodo y una opción local de demostración.
- **Archivos, decisiones y problema.** `app.routes.ts`, `dashboard/`, `categories/category-detail.*`, `category-margin/`, `demo-data.local.ts` y `angular.json`. Se compartió el cálculo del margen y se limitó la carga de datos de demostración al entorno de desarrollo.
- **Verificación, estado y pendientes.** Pruebas de periodos, progreso e historial modificadas. [Flujo n.º 4](https://github.com/vicnx/margen/actions/runs/46740529304) correcto. Versionado. Más adelante se añadió deshacer en `dbc4b33`. Pendientes originales sin constancia.

### 2026-12-01 · Iconos y manifiesto de instalación (`67c85a3`)

- **Objetivo y cambios.** Dotar a la app de identidad en pestañas y accesos instalados. Se incorporaron `public/manifest.webmanifest`, `public/favicon.svg`, iconos PNG y metadatos en `src/index.html`.
- **Decisiones, verificación y estado.** Se declaró el modo `standalone` y se usaron rutas relativas compatibles con Pages. [Flujo n.º 3](https://github.com/vicnx/margen/actions/runs/46737685618) correcto. Versionado. Pruebas de instalación en dispositivos no recuperadas. El uso sin conexión se añadió después en cambios locales.

### 2026-12-01 · Alta, corrección y progreso de registros (`82a939d`)

- **Objetivo y cambios.** Registrar gastos y consumos y corregirlos desde Historial. Se incorporaron el formulario, el cálculo de periodo y el margen acumulado.
- **Archivos, decisiones y problema.** `entry-form.*`, `entry-data.service.ts`, `entry.model.ts`, `period.ts`, `dashboard.*` e `history.*`. Se conserva el límite del momento del registro y se guarda su zona horaria.
- **Verificación, estado y pendientes.** Pruebas de periodos y progreso incorporadas. [Flujo n.º 2](https://github.com/vicnx/margen/actions/runs/46680220644) correcto. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Publicación desde `master` (`4e14bb0`)

- **Objetivo y cambios.** Hacer coincidir la rama de despliegue con la rama del proyecto. Se cambió el disparador de `main` a `master` en `.github/workflows/deploy.yml`.
- **Decisiones, verificación y estado.** Se conservó el flujo de artefactos de Pages. La publicación del [flujo n.º 1](https://github.com/vicnx/margen/actions/runs/46680101033) fue correcta. Versionado. Pendientes específicos sin constancia.

### 2026-12-01 · Tema y acento en IndexedDB (`74cb3f4`)

- **Objetivo y cambios.** Mover las preferencias visuales de `localStorage` a IndexedDB preservando la elección anterior.
- **Archivos, decisiones y problema.** `theme.service.ts`, `theme.model.ts`, `margen-database.ts`, `app.config.ts` y `DATA_MODEL.md`. Se añadió una tabla de preferencias y una ruta de migración de la clave histórica.
- **Verificación, estado y pendientes.** Pruebas de tema modificadas. Sin ejecución directa por `push` localizada. Versionado. Más adelante se ajustó el orden de aplicación en `b4dc509`.

### 2026-12-01 · Iconos de categoría personalizables (`7ef3dfa`)

- **Objetivo y cambios.** Identificar categorías con un icono elegido en el formulario. La selección se guarda en el modelo y se presenta en Categorías e Inicio.
- **Archivos y decisiones.** `category-data.model.ts`, `categories.*` y `dashboard.html`. Se incorporó una lista de emojis para la selección.
- **Verificación, estado y pendientes.** Cambio confirmado en el diff. Sin ejecución directa por `push` localizada. Versionado. Incidencias y pendientes específicos sin constancia.

### 2026-12-01 · Créditos en Ajustes (`be6f957`)

- **Objetivo y cambios.** Mostrar los créditos en la pantalla de Ajustes mediante un componente propio.
- **Archivos y decisiones.** `settings-credits.*`, `settings.*` y `ARCHITECTURE.md`. Se integró la presentación de créditos en su sección de Ajustes.
- **Verificación, estado y pendientes.** Cambio confirmado en el diff. Sin ejecución directa por `push` localizada. Versionado. Incidencias y pendientes específicos sin constancia.

### 2026-12-01 · Persistencia local y categorías (`7a9cb36`)

- **Objetivo y cambios.** Pasar del panel de demostración a categorías persistentes. Se incorporaron modelos, Dexie, servicios, alta, edición y archivado, y un arranque en red local para pruebas en móvil.
- **Archivos, decisiones y problema.** `margen-database.ts`, `category-data.service.ts`, `entry-data.service.ts`, `category-data.model.ts`, `categories/`, `dashboard.ts` y `scripts/show-network-ip.mjs`. Archivar conserva los datos y las referencias históricas.
- **Verificación, estado y pendientes.** Código y documentación contrastados en Git. Sin ejecución directa por `push` localizada. Versionado. Aún quedaba por integrar el flujo de registros, que figura en `82a939d`.

### 2026-12-01 · Base Angular y panel adaptable (`6b7dbd5`)

- **Objetivo y cambios.** Crear MARGEN con Angular, Tailwind, navegación adaptable, temas y panel con datos de demostración. Se definió la base de GitHub Pages.
- **Archivos y decisiones.** `angular.json`, `package.json`, `app.routes.ts`, `app-shell/`, `dashboard/`, `src/styles.css`, `.github/workflows/deploy.yml` y los primeros documentos de `docs/`. Se usaron rutas con hash para mantener la navegación en alojamiento estático.
- **Verificación, estado y pendientes.** Pruebas iniciales de la app, el modelo de categoría y el tema en Git. Sin ejecución directa por `push` localizada. Versionado. Persistencia y gestión real de categorías se añadieron en `7a9cb36`.
