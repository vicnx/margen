# MARGEN — Arquitectura y Decisiones Técnicas

## Stack principal

- **Framework**: Angular 21 LTS (componentes standalone, signals, `inject()`, nuevo control flow `@if` / `@for`).
- **Lenguaje**: TypeScript en modo estricto (`strict: true`, sin `any`).
- **Estilos**: Tailwind CSS 4.x combinado con variables CSS semánticas (`--bg-*`, `--text-*`, `--accent-*`, `--status-*`) para soportar múltiples temas y colores de acento sin duplicar clases.
- **Iconos**: `@lucide/angular`.
- **Enrutamiento**: Angular Router con `withHashLocation()` (`/#/dashboard`, `/#/categories`, `/#/history`, `/#/settings`) para compatibilidad total con alojamiento estático en GitHub Pages sin depender de reescrituras del servidor ni trucos con `404.html`.
- **Alojamiento y CI/CD**: GitHub Pages mediante artefactos oficiales y GitHub Actions (`.github/workflows/deploy.yml`), compilando con `--base-href /margen/`.

## Estructura de carpetas (`src/app/`)

```text
src/app/
├── core/
│   ├── layout/      # AppShell y navegación responsive (barra lateral en escritorio, inferior en móvil)
│   ├── models/      # Interfaces y tipos compartidos (temas, acentos, categorías)
│   └── services/    # ThemeService, Dexie y servicios de datos locales
├── shared/
│   └── ui/          # Componentes reutilizables (PageHeader, Card, ProgressBar, Button)
└── features/
    ├── dashboard/   # Vista principal con categorías activas y resumen de margen
    ├── categories/  # Vista preparatoria de categorías (implementación en Fase 3)
    ├── history/     # Vista preparatoria de historial (implementación en Fase 5)
    └── settings/    # Selector de tema, color de acento y vista previa de estado
```

## Decisiones técnicas clave

1. **Angular 21 LTS frente a v22**: Se elige Angular 21 LTS (`v21-lts`) porque es compatible con Node.js 22 LTS y con el ecosistema actual de `@lucide/angular` y Tailwind CSS 4 sin conflictos de dependencias en `npm ci`.
2. **Solo frontend**: No existe backend, SSR ni autenticación. Las preferencias visuales se guardan en `localStorage` y los datos de negocio en IndexedDB mediante Dexie. Ninguno de estos almacenamientos está cifrado.
3. **Sistema de temas basado en atributos de datos**: `document.documentElement.dataset['theme']` y `dataset['accent']` activan conjuntos de variables CSS semánticas en `src/styles.css`. Así se evitan clases condicionales repartidas por todos los componentes.

