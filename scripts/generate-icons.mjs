// Extrae solo los trazados para compartir un único LucideDynamicIcon en la aplicación.
import '@angular/compiler';
import * as lucide from '@lucide/angular';
import { writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';

const commonIcons = [
  'Archive',
  'Check',
  'ChevronDown',
  'ChevronRight',
  'Clock',
  'HandCoins',
  'Layers',
  'LayoutDashboard',
  'Pencil',
  'Plus',
  'SlidersHorizontal',
];

const settingsIcons = [
  'ChartNoAxesColumn',
  'Cloud',
  'CloudUpload',
  'Palette',
  'RefreshCw',
  'RotateCcw',
];

async function writeIcons(filename, names) {
  const icons = {};
  for (const name of names) {
    const component = lucide[`Lucide${name}`];
    if (!component?.icon) throw new Error(`Icono desconocido: ${name}`);
    const key = name[0].toLowerCase() + name.slice(1);
    icons[key] = component.icon;
  }

  const filepath = `src/app/core/models/${filename}.ts`;
  const source = `// Generado con node scripts/generate-icons.mjs a partir de @lucide/angular.
import type { LucideIconData } from '@lucide/angular';

export const icons = ${JSON.stringify(icons)} satisfies Record<string, LucideIconData>;
`;
  await writeFile(filepath, await format(source, { ...(await resolveConfig(filepath)), filepath }));
}

await writeIcons('icons', commonIcons);
await writeIcons('settings-icons', settingsIcons);
