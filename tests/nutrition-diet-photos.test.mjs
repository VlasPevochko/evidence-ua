import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dietCards} from '../src/nutrition-diets/catalog.mjs';
import {dietCatalogHTML} from '../src/nutrition-diets/render.mjs';

// Фото страв у плитках дієт (рішення власника 2026-12-13, PR #218). П’ять фото зроблено в Canva (середземноморська: фото, яке власник затвердив,
// з келихом вина «лишити як є»; DASH, кетогенна, низьковуглеводна, високобілкова), три в Figma (вегетаріанська, веганська, інтервальне голодування).
// Оригінали лежать у src/nutrition-diets/photos/<id>.jpg, scripts/make-diet-photos.py обрізає їх до 4:3 і пише dist/diet-photos/<id>.webp 960×720.
// Тло світле дерев’яне, тож одне фото підходить обом палітрам (як cell-atlas-card-v1.webp), без пари data-art.
const read = file => fs.readFileSync(file, 'utf8');
const webp = file => { const b = fs.readFileSync(file); return b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP'; };
const size = file => {
  const b = fs.readFileSync(file), kind = b.slice(12, 16).toString();
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const bits = b.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${file}: unknown WebP chunk ${kind}`);
};

const html = dietCatalogHTML(), page = read('dist/nutrition.html');
assert.equal(dietCards.length, 8, 'eight diets have photos');
for (const {id} of dietCards) {
  const file = `dist/diet-photos/${id}.webp`;
  assert(fs.existsSync(file) && webp(file), `${id}: the photo is a WebP file`);
  assert.deepEqual(size(file), [960, 720], `${id}: the photo is 960×720 (4:3)`);
  assert(fs.statSync(file).size < 140_000, `${id}: the photo stays light for a phone (<140 KB)`);
  assert(fs.existsSync(`src/nutrition-diets/photos/${id}.jpg`), `${id}: the original photo is kept in src`);
  const tag = `<img class="nd-photo" src="./diet-photos/${id}.webp?v=1" width="960" height="720" alt="" loading="lazy" decoding="async">`;
  assert(page.includes(tag), `${id}: the page shows one decorative photo in the tile`);
}
const art = html.match(/<span class="nd-art" aria-hidden="true">([\s\S]*?)<span class="nd-card-number">/);
assert(art && (art[1].match(/<img /g) || []).length === 1 && !art[1].includes('data-art'), 'each tile has exactly one picture and no palette pair');
assert(!page.includes('diet-art.svg?v=') && !page.includes('diet-art-cosmic.svg?v='), 'the page no longer loads the SVG tiles');

const css = read('dist/nutrition-diets.css');
assert(css.includes('.nd-art img.nd-photo{transform:none'), 'photos are not enlarged like the SVG drawings');
assert(css.includes('.nd-card:hover .nd-art img.nd-photo{transform:scale(1.04)}'), 'hover only slightly enlarges the photo');

const tool = read('scripts/make-diet-photos.py');
assert(tool.includes("SIZE = (960, 720)") && tool.includes('QUALITY = 70'), 'the script records the size and quality');
assert(tool.includes("SOURCES = ROOT / 'src' / 'nutrition-diets' / 'photos'") && tool.includes("glob('*.jpg')"), 'the script makes a photo from every original in src');
assert.deepEqual(fs.readdirSync('src/nutrition-diets/photos').filter(n => n.endsWith('.jpg')).sort(), dietCards.map(d => `${d.id}.jpg`).sort(), 'one original per diet, no extra photos');
assert(read('docs/NUTRITION-DIET-CARDS.md').includes('diet-photos'), 'the diet cards note describes the photos');

console.log(`Diet photos: ${dietCards.length} WebP photos 960×720, one per tile, light enough for a phone.`);
