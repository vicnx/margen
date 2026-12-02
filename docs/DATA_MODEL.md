# MARGEN — Modelo de Datos

## Persistencia actual

Los datos de negocio y las preferencias visuales se guardan en IndexedDB mediante Dexie (`margen`, versión 3). La versión 3 añade índices para consultar por categoría y fecha, y para paginar por fecha e identificador. El almacenamiento es local a este navegador y no está cifrado.

### Preferencias visuales

- `ThemeId`: `'graphite' | 'light' | 'midnight' | 'forest'` (predeterminado: `'graphite'`).
- `AccentId`: identificador del color de acento elegido por el usuario (por ejemplo `'emerald' | 'sky' | 'amber' | 'rose' | 'violet'`).
- El tema y el acento se guardan en la tabla `preferences` con los identificadores `theme` y `accent`. Cada fila guarda la opción elegida en `value`.
- Al iniciar, se recupera cada preferencia de IndexedDB. Si falta o es inválida, se recupera de la antigua clave `margen.preferences.v1` de `localStorage` o se usa el valor predeterminado. La clave antigua se elimina después de confirmar la transacción.

### Categorías (`Category`)

- Identificador UUID, nombre, periodo, fechas ISO de creación/actualización y marca `archived`.
- Las categorías monetarias guardan moneda ISO 4217 y límite en céntimos enteros (`limitMinorUnits`).
- Las categorías cuantificables guardan unidad y límite numérico positivo.
- Archivar conserva la categoría para mantener referencias del historial; no se elimina físicamente.

### Registros (`Entry`)

- Identificador UUID, referencia de categoría, nombre de categoría al registrar, tipo, cantidad y límite vigente como snapshot.
- Los importes monetarios se guardan en céntimos enteros. Las cantidades conservan sus decimales. Los totales cuantificables suman esos valores en base diez antes de convertir el resultado a un número para el margen y su presentación.
- Los límites y los importes monetarios admiten hasta dos decimales. El límite admite cero para indicar que la categoría no tiene límite. El importe de un registro debe ser mayor que cero.
- `occurredAt` guarda el instante ISO 8601 en UTC. `timeZone` y `periodKey` guardan la zona y el periodo local al registrar.
- `createdAt` guarda el instante de alta en UTC y se conserva al corregir. Dentro de cada día, el detalle de categoría muestra la hora de alta del registro y ordena del último añadido al primero. Si el día de alta difiere del día asociado al registro, muestra también su fecha. Para registros antiguos sin `createdAt` usa `occurredAt` como referencia.
- Las claves de periodo son `YYYY-MM-DD` para diario, `YYYY-Www` para semana ISO (lunes como primer día) y `YYYY-MM` para mensual.

Los snapshots hacen que renombrar o cambiar límites en una categoría no reescriba el contexto de los registros anteriores. Un límite guardado de cero representa una categoría sin límite. Los periodos se asignan usando la zona horaria del navegador. Si se corrige la fecha, se recalcula la clave con la frecuencia original y la zona horaria del navegador en el momento de la corrección. Si se mantiene la fecha, se conservan el instante, la zona y la clave.

Inicio y el detalle calculan el día local de `occurredAt` en la zona `timeZone` guardada. El margen y el historial asignan esos días a periodos diarios, semanales ISO o mensuales según la frecuencia vigente. `periodKey` conserva la referencia al periodo original. Los totales suman registros del mismo tipo y moneda o unidad. El periodo en curso y los futuros usan el límite vigente para el tipo y la unidad actuales. Para los periodos cerrados, la barra usa el último límite guardado en un registro compatible por frecuencia, tipo y moneda o unidad. Cuando solo existe un límite actual compatible, se identifica como tal en la fila. El listado de corrección mantiene accesibles los registros de categorías archivadas.

Inicio consulta el periodo vigente de cada categoría mediante un intervalo UTC que tiene en cuenta las diferencias de zona horaria. Dentro de ese intervalo comprueba el día local de cada registro en su zona guardada. Historial carga 30 registros por vez y usa la fecha y el identificador del último registro como cursor para la siguiente página.

### Copias de seguridad

El JSON de copia usa el identificador `margen-backup` y la versión de archivo `1`, independiente de la versión de IndexedDB. Incluye la fecha de exportación, las categorías activas y archivadas, sus registros y las preferencias de apariencia. Se valida antes de confirmar la restauración, incluidos los identificadores repetidos y las referencias a categorías. La sustitución se hace en una sola transacción y puede conservar el tema y el acento del navegador de destino.

