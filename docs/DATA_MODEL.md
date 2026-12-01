# MARGEN — Modelo de Datos

## Persistencia actual

Los datos de negocio se guardan en IndexedDB mediante Dexie (`margen`, versión 1). El almacenamiento es local a este navegador y no está cifrado.

### Preferencias visuales (`localStorage`)

- `ThemeId`: `'graphite' | 'light' | 'midnight' | 'forest'` (predeterminado: `'graphite'`).
- `AccentId`: identificador del color de acento elegido por el usuario (por ejemplo `'emerald' | 'sky' | 'amber' | 'rose' | 'violet'`).
- Clave de almacenamiento: `margen.preferences.v1`.
- No se duplica esta preferencia en IndexedDB ni hay tabla de ajustes de negocio hasta que exista una preferencia persistente que la necesite.

### Categorías (`Category`)

- Identificador UUID, nombre, periodo, fechas ISO de creación/actualización y marca `archived`.
- Las categorías monetarias guardan moneda ISO 4217 y límite en céntimos enteros (`limitMinorUnits`).
- Las categorías cuantificables guardan unidad y límite numérico positivo.
- Archivar conserva la categoría para mantener referencias del historial; no se elimina físicamente.

### Registros (`Entry`)

- Identificador UUID, referencia de categoría, nombre de categoría al registrar, tipo, cantidad y límite vigente como snapshot.
- Los importes monetarios se guardan en céntimos enteros; las cantidades conservan decimales cuando la unidad los requiere.
- `occurredAt` guarda el instante ISO 8601 en UTC. `timeZone` y `periodKey` guardan la zona y el periodo local al registrar.
- Las claves de periodo son `YYYY-MM-DD` para diario, `YYYY-Www` para semana ISO (lunes como primer día) y `YYYY-MM` para mensual.

Los snapshots hacen que renombrar o cambiar límites en una categoría no reescriba el contexto de los registros anteriores. Los periodos se asignarán usando la zona horaria del navegador al crear el registro.

El dashboard muestra las categorías activas persistidas. El consumo y el estado del margen se conectarán al implementar el registro y sus cálculos por periodo.

