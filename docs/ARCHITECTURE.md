# MARGEN — Arquitectura y Decisiones Técnicas

DateFormatService valida la preferencia local en margen.dateFormat y expone señales para día, mes y fecha con hora. Las vistas y los mensajes usan esos patrones. La preferencia queda fuera de IndexedDB y de las copias. Tailwind analiza las plantillas y las variantes de Button. Los recursos de la PWA y el favicon se generan desde public/favicon.svg.

## Stack principal

- **Framework**. Angular 21.2 (componentes standalone, signals, `inject()`, control flow `@if` / `@for`).
- **Lenguaje**. TypeScript 5.9 en modo estricto (`strict: true`, sin `any`).
- **Estilos**: Tailwind CSS 4.x combinado con variables CSS semánticas (`--bg-*`, `--text-*`, `--accent-*`, `--status-*`) para soportar múltiples temas y colores de acento sin duplicar clases.
- **Iconos**. Las vistas enlazan datos tipados a `LucideDynamicIcon` de `@lucide/angular`. Los trazados exclusivos de Ajustes están en `settings-icons.ts` y viajan con su ruta diferida. Los comunes se encuentran en `icons.ts`. Para añadir un icono, amplía el grupo correspondiente en `scripts/generate-icons.mjs` y ejecútalo desde la raíz. Regenera también al actualizar Lucide. Los emojis de categoría se gestionan por separado.
- **Enrutamiento**: Angular Router con `withHashLocation()` (`/#/dashboard`, `/#/categories`, `/#/categories/:id`, `/#/activity`, `/#/me-deben`, `/#/settings`) para compatibilidad total con alojamiento estático en GitHub Pages sin depender de reescrituras del servidor ni trucos con `404.html`.
- **Alojamiento y CI/CD**. GitHub Pages mediante [GitHub Actions](../.github/workflows/deploy.yml). Usa [Node.js 22](../.nvmrc), instala con `npm ci` y exige que las pruebas pasen antes de compilar con `--base-href /margen/` y publicar. El flujo se activa con los cambios enviados a `master` o manualmente.
- **Pruebas**. Angular ejecuta Vitest con `npm test`. Las pruebas de integración de datos usan `fake-indexeddb`. La cobertura incluye periodos, cálculo de márgenes, preferencias, consultas y validación y restauración de copias.

Las páginas informativas se sirven como HTML estático desde `public/about/`, `public/privacy/` y `public/terms/`, con `public/information.css`. Se enlazan por ruta relativa a la base del documento. Los enlaces internos usan `index.html` para poder abrirlos tras la precarga. Las rutas de directorio con y sin barra se excluyen del retorno de la PWA a Inicio. El worker compara estas rutas tras retirar el prefijo de su ámbito, por eso las exclusiones empiezan por `!/` y omiten `margen`. Las rutas públicas de directorio requieren que el servidor resuelva el índice.

## Estructura de carpetas (`src/app/`)

```text
src/app/
├── core/
│   ├── layout/      # AppShell y navegación responsive (barra lateral en escritorio, inferior en móvil)
│   ├── models/      # Interfaces y tipos compartidos (temas, acentos, categorías)
│   └── services/    # ThemeService, Dexie y servicios de datos locales
├── shared/
│   └── ui/          # Componentes reutilizables (PageHeader, Card, Button, CategoryMargin, ProgressBar)
└── features/
    ├── dashboard/   # Inicio con registro rápido, totales por periodo y progreso del límite
    ├── categories/  # Gestión, margen e historial por periodo con desglose diario
    ├── entries/     # Formulario de alta y corrección de gastos y consumos
    ├── activity/     # Listado de registros para consulta y corrección
    ├── receivables/ # Deudas en euros, independientes de gastos y consumos
    └── settings/    # Selector de tema, acento, vista previa y créditos
```

## Decisiones técnicas clave

1. **Angular 21 LTS frente a v22**: Se elige Angular 21 LTS (`v21-lts`) porque es compatible con Node.js 22 LTS y con el ecosistema actual de `@lucide/angular` y Tailwind CSS 4 sin conflictos de dependencias en `npm ci`.
2. **Solo frontend**: No existe backend, SSR ni autenticación. El tema, el color de acento y los datos de negocio se guardan en IndexedDB mediante Dexie. El almacenamiento no está cifrado.
3. **Sistema de temas basado en atributos de datos**: `document.documentElement.dataset['theme']` y `dataset['accent']` activan conjuntos de variables CSS semánticas en `src/styles.css`. En ese archivo, la consulta (pointer: coarse) and (hover: none) aplica touch-action: pan-x pan-y al documento y un mínimo de 16 px a los campos. No se interceptan eventos táctiles ni se restringe la escala en el viewport. Las muestras de Ajustes usan los mismos atributos y colores. Los enlaces adaptan su acento al tema y los botones primarios usan un fondo más oscuro al pasar el puntero. Al arrancar, tema y acento se aplican juntos cuando termina la transacción de IndexedDB. Si falla, se conserva la apariencia inicial y se puede reintentar la migración en el siguiente arranque.
4. **Carga inicial**: Inicio forma parte del paquete inicial. El formulario de registro se carga al abrirlo y el resto de pantallas se carga al navegar.
5. **Uso sin conexión**. MARGEN habilita el service worker oficial de Angular solo en producción. `ngsw-config.json` precarga el HTML, estilos, paquetes iniciales y diferidos, manifiesto e imágenes. El worker y el manifiesto se resuelven bajo `/margen/`, con URL de inicio y ámbito `./`. Los registros y las preferencias siguen en IndexedDB. La primera sesión necesita conexión hasta que termine la precarga. Consulta [las comprobaciones](PROJECT_STATUS.md) y [el checklist de Safari](RELEASE_READINESS.md#checklist-de-safari-en-iphone).
6. **Actualizaciones de la PWA**. AppUpdateService usa SwUpdate al abrir MARGEN, al registrar el control del worker, al volver a primer plano y al recuperar la conexión. Los intentos automáticos se separan cinco minutos y se omiten cuando la aplicación está oculta o sin conexión. Ajustes permite comprobar manualmente y muestra la versión de package.json y, en Pages, el identificador del commit inyectado por GitHub Actions. Una versión descargada muestra un aviso y el usuario confirma la recarga. El botón queda desactivado durante la restauración de una copia. Se mantiene una versión coherente de los recursos y se conserva IndexedDB en el mismo origen. [Angular · Ciclo de actualización](https://angular.dev/ecosystem/service-workers/communications)

El informe [M-004](RELEASE_READINESS.md) documenta la comprobación de actualización de la PWA en el mismo origen, las pruebas de restauración atómica y los límites pendientes en Safari.

## Modelo de datos

### Persistencia actual

App monta el menú mientras `startDatabase` abre IndexedDB una vez y recupera las preferencias. La interfaz muestra la carga mientras espera y el aviso correspondiente si falla. Las rutas se muestran cuando la base está disponible. Este arranque no modifica el esquema ni borra datos.

Los datos de negocio y las preferencias visuales se guardan en IndexedDB mediante Dexie (`margen`, versión 4). La versión 3 añade índices para consultar por categoría y fecha, y para paginar por fecha e identificador. La versión 4 añade únicamente la tabla `receivables` y conserva categorías, registros y preferencias. El almacenamiento es local a este navegador y no está cifrado.

#### Preferencias visuales

- `ThemeId`: `'graphite' | 'light' | 'midnight' | 'forest'` (predeterminado: `'graphite'`).
- `AccentId`: identificador del color de acento elegido por el usuario (por ejemplo `'emerald' | 'sky' | 'amber' | 'rose' | 'violet'`).
- El tema y el acento se guardan en la tabla `preferences` con los identificadores `theme` y `accent`. Cada fila guarda la opción elegida en `value`.
- Al iniciar, se recupera cada preferencia de IndexedDB. Si falta o es inválida, se recupera de la antigua clave `margen.preferences.v1` de `localStorage` o se usa el valor predeterminado. La clave antigua se elimina después de confirmar la transacción.
- La aplicación añade la fila `mascot` a la misma tabla. Al elegir una mascota, su identificador y el acento asociado se escriben en la misma transacción.

#### Categorías (`Category`)

- Identificador UUID, nombre, periodo, fechas ISO de creación/actualización y marca `archived`.
- Las categorías monetarias guardan moneda ISO 4217 y límite en céntimos enteros (`limitMinorUnits`).
- Las categorías cuantificables guardan una unidad y un límite numérico no negativo. El cero indica que la categoría no tiene límite.
- Archivar conserva la categoría para mantener referencias del historial; no se elimina físicamente.

#### Registros (`Entry`)

- Identificador UUID, referencia de categoría, nombre de categoría al registrar, tipo, cantidad y límite vigente como snapshot.
- EntryForm conserva el texto introducido con teclado decimal. EntryDraft acepta texto o número para mantener el atajo +1. EntryDataService valida la entrada y convierte los importes con toMinorUnits antes de persistirlos. EntryForm y Me deben comparten formatMoneyInput para editar céntimos sin pasar por una división en coma flotante. Ayer se calcula con shiftCalendarDate sobre el día local.
- Los importes monetarios se guardan en céntimos enteros. Las cantidades conservan sus decimales. Los totales cuantificables suman esos valores en base diez antes de convertir el resultado a un número para el margen y su presentación.
- Los límites y los importes monetarios admiten hasta dos decimales. El límite admite cero para indicar que la categoría no tiene límite. El importe de un registro debe ser mayor que cero.
- `occurredAt` guarda el instante ISO 8601 en UTC. `timeZone` y `periodKey` guardan la zona y el periodo local al registrar.
- `createdAt` guarda el instante de alta en UTC y se conserva al corregir. Dentro de cada día, el detalle de categoría muestra la hora de alta del registro y ordena del último añadido al primero. Si el día de alta difiere del día asociado al registro, muestra también su fecha. Para registros antiguos sin `createdAt` usa `occurredAt` como referencia.
- Las claves de periodo son `YYYY-MM-DD` para diario, `YYYY-Www` para semana ISO (lunes como primer día) y `YYYY-MM` para mensual.

Los snapshots hacen que renombrar o cambiar límites en una categoría no reescriba el contexto de los registros anteriores. Un límite guardado de cero representa una categoría sin límite. Los periodos se asignan usando la zona horaria del navegador. Si se corrige la fecha, se recalcula la clave con la frecuencia original y la zona horaria del navegador en el momento de la corrección. Si se mantiene la fecha, se conservan el instante, la zona y la clave.

Inicio y el detalle calculan el día local de `occurredAt` en la zona `timeZone` guardada. El margen y el historial asignan esos días a periodos diarios, semanales ISO o mensuales según la frecuencia vigente. `periodKey` conserva la referencia al periodo original. Los totales suman registros del mismo tipo y moneda o unidad. El periodo en curso y los futuros usan el límite vigente para el tipo y la unidad actuales. Para los periodos cerrados, la barra usa el último límite guardado en un registro compatible por frecuencia, tipo y moneda o unidad. Cuando solo existe un límite actual compatible, se identifica como tal en la fila. El listado de corrección mantiene accesibles los registros de categorías archivadas.

PersonSuggestions recibe los grupos pendientes ya ordenados por fecha. Comparte la normalización de nombres y el formato de saldos en céntimos con el listado. ReceivableForm mantiene el nombre editable y dirige el foco al importe al elegir una sugerencia.

Receivables gestiona los datos, el foco y las confirmaciones. ReceivableForm recibe un ReceivableEditor con el borrador y emite guardar o cancelar. ReceivableActions emite las acciones de cada deuda y utiliza DeleteConfirmation. El formulario de Me deben usa una consulta de contenedor de Tailwind a partir de 25 rem para distribuir Importe y Fecha en dos columnas de al menos 12 rem. AppShell comparte el ancho de la barra lateral con las confirmaciones flotantes. DateField comparte la presentación de fechas de deudas y registros. La fecha visible se formatea con DatePipe y el input nativo superpuesto conserva el valor ISO, el foco y el acceso al calendario.

La directiva DashboardOrder gestiona el arrastre en la cuadrícula existente. Distingue la pulsación larga de 350 ms del desplazamiento y excluye botones y formularios. Calcula la posición de las tarjetas al activar el gesto y previsualiza el movimiento mediante traslaciones. Dashboard recibe los índices y conserva las posiciones ocultas por Avisos. DashboardOrderService guarda los identificadores en localStorage (margen.dashboardOrder) y la autorización para reordenar en margen.dashboardOrderEnabled. La opción se activa por defecto. Si falla el guardado del interruptor se aplica durante la sesión y Ajustes muestra un aviso. Ignora identificadores desconocidos y duplicados. Si la lectura falla se usa el orden de entrada. Si falla la escritura se conserva el orden anterior y se informa al usuario. Esta preferencia local queda fuera de IndexedDB y de las copias de Drive.

DashboardCompanion se carga mediante @defer al mostrar Inicio con categorías y la mascota activa. summarizeLimits reutiliza las métricas de Dashboard antes del filtro, sin consultas ni sumas de unidades distintas. MascotCharacter combina SVG local con animaciones CSS condicionadas por prefers-reduced-motion. MascotAvatar conserva los retratos pequeños. SettingsSwitch comparte el control entre las opciones de mascota y reordenación. MascotService conserva visibilidad y movimiento en localStorage (margen.mascot.visible y margen.mascot.animated), fuera de las copias. La elección del personaje y su acento siguen en IndexedDB. CategoryMargin abre su explicación desde el porcentaje.

En Inicio, DashboardHeader controla el filtro temporal Todas/Avisos y el acceso a Me deben. Solo los botones de .segmented-control se reparten el ancho disponible. La ida y la vuelta entre ambas vistas usan botones de tipo button con RouterLink para que Angular gestione la navegación sin ofrecer la apertura de una URL en otra pestaña. DashboardOverview agrupa nombre, totales y acciones. Dashboard calcula las métricas una vez por tarjeta con evaluateCategoryLimit. El filtro y CategoryMargin usan ese resultado sin lecturas adicionales. El router conserva las rutas con hash y usa withInMemoryScrolling con scrollPositionRestoration habilitado para volver arriba en navegaciones nuevas e intentar recuperar la posición al retroceder. La restauración depende de la altura disponible al renderizar. AppShell usa ViewportScroller al repetir el destino exacto. La animación CSS se limita al contenido insertado junto a router-outlet con movimiento permitido.

AppShell delega la cabecera en cada pantalla y centraliza el tamaño táctil móvil de Button. Las columnas dependen del ancho disponible y una consulta de contenedor adapta las acciones a cada tarjeta.

ConfirmationBadge conserva el anuncio accesible y el temporizador. Admite presentación flotante y proyecta acciones como Deshacer. EntryConfirmation da formato al mensaje una vez por pantalla. Dashboard conserva el registro que se puede deshacer. AppShell comparte los márgenes de navegación mediante variables CSS. LoadError presenta los fallos de carga y emite retry para que cada pantalla controle sus datos.

CategoryLink centraliza el enlace al detalle en Inicio y Categorías. Conserva el identificador de foco y el origen de la navegación. Las clases category-grid y form-actions en styles.css comparten distribución entre pantallas.

DashboardStart ofrece los dos tipos de categoría y usa el parámetro first. Categories solo acepta monetary o quantity cuando no hay categorías activas. En ese flujo, al guardar se reemplaza la ruta del formulario por Inicio. CategoryIconPicker comparte la selección mediante model en alta y edición. EmptyState reúne tarjeta, mascota y textos y proyecta las acciones de cada pantalla. La clase loading-status centraliza el indicador de carga.

CategoryIconPicker usa el catálogo local category-icons.ts del módulo de categorías. El diálogo nativo se abre con showModal y reutiliza Button, field-input y los colores del tema. El diálogo comparte una regla de centrado con márgenes automáticos y altura máxima de 80 dvh en todas las pantallas. Cada opción usa su nombre como etiqueta accesible y autofocus sitúa el foco en la selección. Solo se guarda el emoji como texto, manteniendo el formato de las copias y los valores antiguos ajenos al catálogo.

Categories controla la lista, el archivado y el foco. CategoryForm recibe la categoría opcional, valida y guarda el borrador y emite el resultado o la cancelación. ActivityHeader integra MonthSelector y los controles de filtro. Activity utiliza groupEntriesByDay y summarizeEntryDays para agrupar por día local en orden descendente. EntryDayHeader comparte fecha y totales con el detalle de categoría. La ruta anterior `/#/history` redirige a `/#/activity`. MovementRow presenta un movimiento y emite la petición de corrección. La señal editingId de Activity determina qué fila monta MovementEditor. Su señal busy agrupa las escrituras del formulario y del borrado. Al cambiar de movimiento se destruye el formulario anterior con su borrador local. CategoryDataService obtiene un mapa de categorías activas y archivadas una vez por visita, sin consultas individuales por fila. Si falla esta lectura se utiliza un icono genérico. El detalle y Actividad comparten LocalDayService.relativeDays, getEntryRecordedTime y EntryAmountPipe. CategoryLink y MovementRow comparten la clase category-icon.

Inicio consulta el periodo vigente de cada categoría mediante un intervalo UTC que tiene en cuenta las diferencias de zona horaria. Lee cada intervalo en bloque con el índice `[categoryId+occurredAt]` y `toArray()`. Después filtra en memoria por la fecha local de cada registro en su zona guardada. Así evita recorrer un cursor por cada intervalo. Sin categorías activas omite la consulta de registros. Dashboard reutiliza CategoryProgress.consumed para el acumulado semanal o mensual. DashboardTotal presenta una fila por periodo. El desglose de hoy se calcula en categorías diarias y cuando showToday está activo. El campo booleano opcional se guarda en cada categoría sin modificar índices ni versiones de IndexedDB o de copia. Si falta, se interpreta como desactivado. El lector de copias valida el tipo.

Actividad usa EntryDataService.listForMonth con el índice occurredAt y comparte con Inicio el cálculo de límites UTC ampliados en un día por extremo. El filtro por zona horaria se aplica antes de sumar. La consulta mensual sustituye al cursor global y conserva el esquema de IndexedDB. Activity limita solo las filas visibles, en bloques de 30, para que un corte dentro de un día no modifique sus totales. La memoria utilizada depende del número de movimientos del mes.

Activity calcula el resumen mensual a partir de las coincidencias del mes antes de paginar. ActivityMonthSummary presenta los grupos con EntryAmountPipe. Tanto el resumen como los totales diarios reutilizan sumEntryAmounts para separar moneda y unidad.

La comparación crea ActivityMonthComparison al abrirla y lee únicamente el mes previo por EntryDataService. Ambos periodos reutilizan filterActivityEntries y sumEntryAmounts. En meses cerrados, sumAmounts calcula la diferencia por moneda o unidad con la misma precisión de los totales. Cambiar de filtro recalcula los resultados con los datos ya cargados. El estado de la comparación es independiente de la carga y la edición de la lista principal.

La evolución de Actividad se carga bajo demanda. EntryDataService hace una consulta indexada para los seis meses cerrados y filtra por el mes de la zona guardada en cada registro. ActivityTrend vuelve a calcular las series al cambiar los filtros sin consultar de nuevo IndexedDB. ActivityTrend y CategoryTrend comparten PeriodBars.

MovementEditor mantiene EntryForm oculto durante la confirmación y usa EntrySummary para mostrar los datos originales. DeleteConfirmation se comparte con Me deben y enfoca Cancelar al abrir. EntryDataService.remove lee el registro, compara su contenido con la versión seleccionada y elimina por identificador en la misma transacción de IndexedDB. Deshacer +1 reutiliza esta operación. Activity aplica el resultado antes de recargar el mes para conservar la lista correcta si la lectura falla.

ActivityHeader construye las opciones de categoría con los identificadores del mes y mantiene la selección al navegar. Utiliza el nombre actual si está disponible y el histórico como alternativa. Activity calcula filteredEntries por tipo guardado e identificador antes de agrupar, sumar y limitar las filas. Cambiar filtros reutiliza los registros cargados en memoria. DashboardHeader y ActivityHeader comparten los estilos de segmented-control.

ActivityPosition recuerda en memoria el mes, los filtros, el límite de filas, el desplazamiento y la posición de la primera fila visible al iniciar una navegación. Al volver, Activity lee otra vez IndexedDB. Tras el evento Scroll del router y el renderizado de la lista, recupera la posición de esa fila por su identificador. Si la fila desapareció se utiliza el desplazamiento anterior. Al cambiar de mes se ignora el desplazamiento pendiente. No se conserva el formulario ni se almacenan movimientos en el servicio.

#### Deudas a cobrar (`Receivable`)

Se guardan por identificador en `receivables`, con persona obligatoria de hasta 80 caracteres, céntimos positivos, concepto opcional de hasta 200 caracteres, fecha local del calendario y marcas UTC de creación y actualización. `paidOn` vale `null` mientras la deuda está pendiente y toma la fecha local al cobrarla. Reabrirla borra esa fecha. El formulario interpreta los dígitos en céntimos antes de convertirlos a número y el total agrega con `BigInt`. No hay relación con las categorías ni los registros de gasto o consumo.

El agrupamiento por nombre se calcula al presentar las deudas. No cambia la identidad, el importe ni la fecha de cada anotación, ni el formato de las copias.

#### Copias de seguridad

La integración opcional con Google Drive es la excepción autorizada al funcionamiento local. [Configuración](GOOGLE_DRIVE.md). Angular proporciona `DriveAuthService`, `DriveService` y `DriveBackupService` en la raíz para mantener la conexión al navegar. El último coordina las operaciones manuales y los estados de conexión, historial y vista previa. Cada una de esas vistas tiene un componente independiente. SettingsAppearance agrupa los selectores y usa los servicios de tema y mascota existentes. SettingsSection proporciona un desplegable nativo con resumen y proyección de contenido. Los errores de persistencia quedan fuera de los desplegables. Button adapta las etiquetas a varias líneas en toda la aplicación. Google Identity Services se carga a petición desde Google. El ID público de producción se define en `DRIVE_CLIENT_ID` y se incluye en el paquete de Ajustes. El cliente web solicita solo `drive.appdata` mediante [el flujo de token](https://developers.google.com/identity/oauth2/web/guides/use-token-model). La cuenta se identifica mediante `about.get`. El token permanece en memoria. Tras confirmar la cuenta, se recuerda el correo en localStorage (`margen.drive.account`) y se envía como [login_hint](https://developers.google.com/identity/oauth2/web/reference/js-reference) al renovar el permiso a petición del usuario. Recargar, caducar o recibir un 401 exige renovar el acceso. Desconectar u olvidar elimina el correo y el token local. El permiso concedido se administra en Google.

Tras guardar y verificar o restaurar, se recuerda el identificador de la última copia utilizada en `localStorage` bajo `margen.drive.lastCopy`. Es una referencia para avisos, no concede acceso a Drive. Si el navegador bloquea ese almacenamiento se usa la referencia en memoria. Antes de guardar se consulta el historial completo y se compara con la última copia visible. El esquema IndexedDB sigue en v4.

La retención se aplica automáticamente al guardar una copia. Tras verificar la nueva, se comprueba que Drive contiene exactamente la nueva y las anteriores. Solo entonces se eliminan por identificador las copias más antiguas que exceden el límite de diez. Conectar, revisar y restaurar no activan esta operación. Drive no ofrece una transacción para el conjunto, así que un cambio remoto o un fallo de red puede dejar copias adicionales para un guardado posterior.

Cada guardado crea una nueva versión en `appDataFolder` mediante una [sesión de subida](https://developers.google.com/workspace/drive/api/guides/manage-uploads) y un PUT completo. Se valida el destino y se compara con el contenido leído antes de confirmar. No hay reanudación automática. La lista se ordena por fecha de creación y usa paginación. No se cachean llamadas a Drive en el worker ni se añade cifrado propio. La interfaz ya no gestiona archivos locales.

El JSON `margen-backup` se guarda internamente como versión `2`, independiente del esquema IndexedDB. Incluye las deudas en `receivables`, además de categorías, registros y preferencias. Las versiones anteriores de la aplicación rechazan la v2 al reconocer una versión de archivo incompatible. Al restaurar una copia v2, sus deudas sustituyen a las locales. Al restaurar una copia v1 se conservan las deudas locales. La vista previa anticipa qué ocurre en cada caso.

Los identificadores repetidos, los importes, las fechas, la mascota y las referencias a categorías se validan antes de confirmar. Una sola transacción abarca la restauración. Con la opción de apariencia desmarcada se conservan todas las preferencias locales. Una copia sin mascota mantiene la local cuando se restaura la apariencia. Una copia con mascota restaura los tres valores sin recalcular el acento.

## Decisiones y evidencia histórica

Las reglas de producto y trabajo proceden de la documentación del proyecto y de las instrucciones del propietario. Las elecciones técnicas históricas se describen con la evidencia disponible. Las propuestas abiertas se mantienen en el [roadmap](PROJECT_STATUS.md#trabajo-pendiente).

### Producto y colaboración

- **Ámbito personal y local**. MARGEN controla presupuestos y consumos medibles por categoría. El margen informa a partir del 80 % y marca el límite desde el 100 %. Se conserva la posibilidad de registrar al superarlo. Fuentes: [producto](PRODUCT.md) y [reglas Guardian](../AGENTS.md).
- **Colaboración y aprobación**. El propietario decide el alcance. ChatGPT ayuda a planificar y diseñar. Codex implementa, comprueba y mantiene el contexto después de cada cambio, incluso parcial. El material de transferencia se adjunta manualmente desde `.chatgpt/` y se regenera a partir de los documentos compartidos. Fuente: solicitud del propietario del 4 de diciembre de 2026.

### Diseño e implementación

| Decisión observada | Motivo recuperado | Evidencia |
|---|---|---|
| Separar los temas de los colores de acento y usar variables semánticas | Permitir que ambos se combinen y que los componentes compartan las reglas de color. | [Guía de diseño](PRODUCT.md#diseño-visual-y-accesibilidad) y `6b7dbd5`. |
| Usar un gráfico de los últimos seis periodos completos | Comparar periodos cerrados con una ventana consistente. El motivo exacto de elegir seis no está registrado. | [Producto](PRODUCT.md) y `4b10041`. |
| Mantener la app en frontend con Angular standalone e IndexedDB | Guardar datos y preferencias en el navegador. La documentación anterior recoge la elección de Angular 21 frente a 22 por la compatibilidad prevista con Node.js 22, Lucide y Tailwind. | [Arquitectura](ARCHITECTURE.md). |
| Usar rutas con hash y base `/margen/` | Permitir navegación en alojamiento estático sin reescrituras del servidor. | [Arquitectura](ARCHITECTURE.md) y `6b7dbd5`. |
| Guardar importes en céntimos y conservar datos del momento del registro | Conservar el contexto histórico cuando cambia la categoría y evitar errores con decimales monetarios. | [Modelo de datos](#modelo-de-datos), `82a939d` y `09e2a3f`. |
| Archivar categorías conservando sus registros | Mantener el historial disponible para consulta y corrección. | [Modelo de datos](#modelo-de-datos) y `7a9cb36`. |
| Usar un JSON versionado y restauración transaccional | Trasladar los datos entre navegadores y evitar una sustitución parcial si falla una escritura. | [Modelo de datos](#modelo-de-datos) y `41ce006`. |
| Exigir que CI ejecute las pruebas antes de publicar | Detener la compilación y publicación si falla la suite. | [Arquitectura](ARCHITECTURE.md) y `2269e38`. |

El historial disponible no conserva el razonamiento de todas las decisiones visuales, los debates de aprobación ni un listado completo de alternativas descartadas. El [registro de actividad](CHANGELOG.md) identifica la evidencia que se pudo recuperar.
