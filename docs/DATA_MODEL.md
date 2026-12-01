# MARGEN — Modelo de Datos

## Fase 1 (Actual)

En la Fase 1 no hay persistencia de negocio en IndexedDB. Existen dos modelos ligeros en `src/app/core/models/`:

### Preferencias visuales (`localStorage`)

- `ThemeId`: `'graphite' | 'light' | 'midnight' | 'forest'` (predeterminado: `'graphite'`).
- `AccentId`: identificador del color de acento elegido por el usuario (por ejemplo `'emerald' | 'sky' | 'amber' | 'rose' | 'violet'`).
- Clave de almacenamiento: `margen.preferences.v1`.

### Categoría de demostración (`CategoryLimitPreview`)

- `id`: identificador único.
- `name`: nombre visible (p. ej. `Alimentación`, `Gasolina`, `Tabaco`).
- `type`: `'monetary' | 'quantity'`.
- `unit`: `'€'` o `'unidades'`.
- `period`: `'daily' | 'weekly' | 'monthly'`.
- `limit`: límite numérico positivo.
- `consumed`: cantidad consumida en el periodo actual.
- Estado calculado (función pura):
  - `ratio = limit > 0 ? consumed / limit : 0`
  - `status`: `'normal'` (`< 0.8`), `'warning'` (`0.8 <= ratio < 1`), `'exceeded'` (`>= 1`).

## Fases posteriores (Previsto en Fase 2+)

En la Fase 2 se incorporará Dexie sobre IndexedDB (almacenamiento local del navegador, no cifrado) con entidades separadas para:

- **Category**: definición actual de la categoría (`id`, `name`, `type`, `unit`, `period`, `limit`, `createdAt`, `archived`).
- **Entry**: registros individuales (`id`, `categoryId`, `amount`, `note`, `occurredAt`, `periodKey`), conservando el límite vigente o la referencia temporal para que cambiar un límite futuro no altere el historial pasado.
- **Settings**: preferencias extendidas de la aplicación.

