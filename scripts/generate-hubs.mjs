import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GENRE_METADATA,
  TAG_METADATA,
  buildGenreHtml,
  buildTagHtml,
  buildGenresIndexHtml,
  buildTagsIndexHtml,
} from '../hub-builder.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const gamesDir = path.join(ROOT_DIR, 'games');
const tagsDir = path.join(ROOT_DIR, 'tags');

fs.mkdirSync(gamesDir, { recursive: true });
fs.mkdirSync(tagsDir, { recursive: true });

fs.writeFileSync(path.join(gamesDir, 'index.html'), buildGenresIndexHtml(), 'utf8');
let generatedCount = 1;

for (const genre of GENRE_METADATA) {
  const html = buildGenreHtml(genre.slug);
  if (html) {
    fs.writeFileSync(path.join(gamesDir, `${genre.slug}.html`), html, 'utf8');
    generatedCount++;
  }
}

fs.writeFileSync(path.join(tagsDir, 'index.html'), buildTagsIndexHtml(), 'utf8');
generatedCount++;

for (const tag of TAG_METADATA) {
  const html = buildTagHtml(tag.slug);
  if (html) {
    fs.writeFileSync(path.join(tagsDir, `${tag.slug}.html`), html, 'utf8');
    generatedCount++;
  }
}

console.log(`Generated ${generatedCount} static genre & tag hub HTML files.`);
