# MARGEN — Arquitectura y Decisiones Técnicas

## Stack principal

- **Framework**: Angular 21 LTS (componentes standalone, signals, `inject()`, nuevo control flow `@if` / `@for`).
- **Lenguaje**: TypeScript en modo estricto (`strict: true`, sin `any`).
- **Estilos**: Tailwind CSS 4.x combinado con variables CSS semánticas (`--bg-*`, `--text-*`, `--accent-*`, `--status-*`) para soportar múltiples temas y colores de acento sin duplicar clases.
- **Iconos**: `@lucide/angular`.
- **Enrutamiento**: Angular Router con `withHashLocation()` (`/#/dashboard`, `/#/categories`, `/#/categories/:id`, `/#/history`, `/#/settings`) para compatibilidad total con alojamiento estático en GitHub Pages sin depender de reescrituras del servidor ni trucos con `404.html`.
- **Alojamiento y CI/CD**: GitHub Pages mediante artefactos oficiales y GitHub Actions (`.github/workflows/deploy.yml`). Las pruebas unitarias deben pasar antes de compilar con `--base-href /margen/` y publicar.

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
    ├── dashboard/   # Inicio con registro rápido, totales de hoy y progreso del límite
    ├── categories/  # Gestión, margen e historial por periodo con desglose diario
    ├── entries/     # Formulario de alta y corrección de gastos y consumos
    ├── history/     # Listado de registros para consulta y corrección
    └── settings/    # Selector de tema, acento, vista previa y créditos
```

## Decisiones técnicas clave

1. **Angular 21 LTS frente a v22**: Se elige Angular 21 LTS (`v21-lts`) porque es compatible con Node.js 22 LTS y con el ecosistema actual de `@lucide/angular` y Tailwind CSS 4 sin conflictos de dependencias en `npm ci`.
2. **Solo frontend**: No existe backend, SSR ni autenticación. El tema, el color de acento y los datos de negocio se guardan en IndexedDB mediante Dexie. El almacenamiento no está cifrado.
3. **Sistema de temas basado en atributos de datos**: `document.documentElement.dataset['theme']` y `dataset['accent']` activan conjuntos de variables CSS semánticas en `src/styles.css`. Las muestras de Ajustes usan los mismos atributos y colores. Los enlaces adaptan su acento al tema y los botones primarios usan un fondo más oscuro al pasar el puntero. Al arrancar, tema y acento se aplican juntos cuando termina la transacción de IndexedDB. Si falla, se conserva la apariencia inicial y se puede reintentar la migración en el siguiente arranque.
4. **Carga inicial**: Inicio forma parte del paquete inicial. El formulario de registro se carga al abrirlo y el resto de pantallas se carga al navegar.

