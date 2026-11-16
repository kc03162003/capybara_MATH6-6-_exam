import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('pages-dist');
const prefix = '/capybara_MATH6-6-_exam';

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await visit(file);
      continue;
    }
    if (!/\.(?:html|css|js)$/.test(entry.name)) continue;
    const source = await readFile(file, 'utf8');
    const fixed = source
      .replaceAll(`${prefix}/assets/`, '__PAGES_ASSETS__')
      .replaceAll(`${prefix}/sound/`, '__PAGES_SOUND__')
      .replaceAll('/assets/', `${prefix}/assets/`)
      .replaceAll('/sound/', `${prefix}/sound/`)
      .replaceAll('__PAGES_ASSETS__', `${prefix}/assets/`)
      .replaceAll('__PAGES_SOUND__', `${prefix}/sound/`);
    if (fixed !== source) await writeFile(file, fixed);
  }
}

await visit(root);
