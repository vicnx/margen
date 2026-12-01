# MARGEN

> *"Controla lo que gastas. Controla lo que consumes. Conoce siempre tu margen."*

MARGEN es una aplicación web personal, 100 % frontend, para controlar límites de gasto monetario y consumo cuantificable en distintos periodos sin bloquear registros al superar un límite.

## Requisitos

- **Node.js**: `22.23.2` (definido en [`.nvmrc`](.nvmrc))
- **npm**: `10.x` o superior
- **Git**

## Instalación de dependencias

```bash
npm ci
```

Para instalar desde cero o actualizar `package-lock.json` tras modificar `package.json`:

```bash
npm install
```

## Arranque local

```bash
npm start
```

La aplicación quedará disponible en `http://localhost:4200/#/dashboard`.

Al iniciar la aplicación con `npm start` o `npm run start:network`, abre **Ajustes → Datos de prueba → Cargar Comidas y Cigarros**. El bloque aparece al principio de Ajustes en el servidor de desarrollo. Puedes volver a pulsar **Cargar Comidas y Cigarros** para incorporar los meses nuevos a los ejemplos ya cargados. Para eliminarlas junto con sus registros, usa **Retirar datos de prueba**.

## Pruebas unitarias

```bash
npm test -- --watch=false
```

## Compilación

### Compilación de producción estándar

```bash
npm run build
```

### Compilación para GitHub Pages

```bash
npm run build:pages
```

Ejecuta `ng build --base-href /margen/` y genera los archivos estáticos en `dist/margen/browser/`, con `index.html` directamente en esa carpeta.

## Despliegue automático con GitHub Actions y GitHub Pages

El repositorio incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Se dispara automáticamente con cada `push` a la rama `master` o de forma manual mediante `workflow_dispatch`.
2. El job `build` instala dependencias con `npm ci` usando la versión de Node de `.nvmrc` y ejecuta `npm test -- --watch=false`. Si las pruebas pasan, compila con `npm run build:pages` y sube `dist/margen/browser` como artefacto de Pages.
3. El job `deploy` depende de `build` y publica ese artefacto en el entorno `github-pages` mediante `actions/deploy-pages` y el `GITHUB_TOKEN` con permisos mínimos (`pages: write` e `id-token: write`).
4. Usa `concurrency` con el grupo `pages` y `cancel-in-progress: false` para evitar despliegues simultáneos sin interrumpir uno ya en curso.

### Configuración previa en GitHub

En el repositorio de GitHub debe estar seleccionada la fuente oficial de Actions:

`Settings → Pages → Build and deployment → Source → GitHub Actions`

### Cómo revisar errores en Actions

1. Abre la pestaña **Actions** del repositorio en GitHub.
2. Selecciona la ejecución del workflow **Deploy MARGEN to GitHub Pages**.
3. Revisa el job que haya fallado (`build` o `deploy`) y abre el paso marcado con error. **Run unit tests** muestra qué pruebas fallaron. **Build for GitHub Pages** muestra los errores de compilación.

### URL pública prevista

Una vez publicado correctamente el artefacto tras un `push` a `master`, la aplicación estará accesible en:

`https://<usuario>.github.io/margen/`

Las rutas utilizan navegación mediante hash (`withHashLocation()`), por ejemplo:

`https://<usuario>.github.io/margen/#/dashboard`

## Estructura principal del proyecto

```text
margen/
├── .github/workflows/deploy.yml   # Despliegue automático a GitHub Pages
├── docs/                          # Documentación funcional, arquitectura, modelo y roadmap
├── public/                        # Activos estáticos públicos
├── src/
│   ├── styles.css                 # Tailwind CSS 4 + variables CSS de temas y acentos
│   └── app/
│       ├── core/
│       │   ├── layout/            # AppShell y navegación responsive
│       │   ├── models/            # Modelos e interfaces compartidas
│       │   └── services/          # Servicios globales (ThemeService)
│       ├── shared/ui/             # Componentes reutilizables (Button, Card, PageHeader, ProgressBar)
│       └── features/              # Vistas por dominio (dashboard, categories, history, settings)
├── .nvmrc                         # Versión fija de Node.js para desarrollo y CI
├── AGENTS.md                      # Reglas permanentes de MARGEN GUARDIAN
├── angular.json                   # Configuración de compilación y pruebas de Angular
└── package.json                   # Scripts y dependencias del proyecto
```
