import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { posix } from 'node:path';

const root = new URL('../', import.meta.url);
const destination = new URL('.chatgpt/', root);
const contextSources = ['PRODUCT.md', 'ARCHITECTURE.md'];

async function readMarkdown(file) {
  const markdown = await readFile(new URL(`docs/${file}`, root), 'utf8');

  // Los adjuntos pueden leerse sin acceso al repositorio.
  return markdown.trim().replace(/\[([^\]\n]+)\]\(([^\s)]+)\)/g, (link, label, href) => {
    if (/^(?:[a-z][a-z\d+.-]*:|#)/i.test(href)) return link;
    return `${label} (\`${posix.normalize(`docs/${href}`)}\`)`;
  });
}

function nestHeadings(markdown) {
  let inCodeBlock = false;
  return markdown
    .split(/\r?\n/)
    .map((line) => {
      if (line.startsWith('```')) inCodeBlock = !inCodeBlock;
      return !inCodeBlock && /^#{1,5} /.test(line) ? `#${line}` : line;
    })
    .join('\n');
}

const [context, status, changelog] = await Promise.all([
  Promise.all(contextSources.map(readMarkdown)),
  readMarkdown('PROJECT_STATUS.md'),
  readMarkdown('CHANGELOG.md'),
]);

const files = {
  'CONTEXT.md': [
    '# MARGEN — Contexto de producto y desarrollo',
    'ChatGPT ayuda con producto, planificación y diseño. El propietario aprueba el alcance. Codex implementa, verifica y documenta los cambios.',
    'Usa STATUS.md para distinguir qué está publicado, qué existe solo en local y qué falta verificar. Consulta CHANGELOG.md para recuperar la evidencia histórica. Si propones una tarea para Codex, indica su objetivo, alcance y criterios de aceptación.',
    ...context.map(nestHeadings),
  ].join('\n\n'),
  'STATUS.md': status,
  'CHANGELOG.md': changelog,
};

await mkdir(destination, { recursive: true });
await Promise.all(
  Object.entries(files).map(([name, markdown]) =>
    writeFile(new URL(name, destination), `${markdown}\n`, 'utf8'),
  ),
);

console.log('Adjuntos actualizados en .chatgpt/');
