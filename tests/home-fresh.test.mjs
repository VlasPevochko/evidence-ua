import assert from 'node:assert/strict';
import fs from 'node:fs';
import {STUDIES} from '../dist/research-data.js';

// Головна, рішення власника 2026-10-31: блок «Нове на сайті» (пункт 2) і виправлення дрібного тексту (пункт 3). Космічний вигляд лишається.
const html=fs.readFileSync('dist/index.html','utf8'),css=fs.readFileSync('dist/home-fresh.css','utf8');
const fold=html.slice(html.indexOf('<details class="home-fresh-fold">'),html.indexOf('</details>',html.indexOf('<details class="home-fresh-fold">'))+10);
assert(fold&&!/<details class="home-fresh-fold"[^>]*open/.test(fold),'the update section starts folded in native HTML');
assert(fold.includes('Розбори, схеми й зміни на сайті')&&fold.includes('<section class="home-fresh"'),'the summary previews the retained section');
const block=html.slice(html.indexOf('<section class="home-fresh"'),html.indexOf('</section>',html.indexOf('<section class="home-fresh"')));
assert(block.includes('id="home-fresh-title"')&&block.includes('Свіжі розбори й схеми'),'the block has its heading');
// 2026-11-02 (T4, картки різної форми): кожна картка отримала свій модифікатор (--study, --scheme, --journal), тому клас уже не лише «home-fresh-card».
// 2026-12-04 («Шкала змін», docs/HOME_CHANGES_TIMELINE.md): картка журналу стала статтею зі шкалою; на журнал веде її посилання «Відкрити журнал змін».
for(const href of ['./research.html','./mechanisms.html'])assert(new RegExp(`<a class="home-fresh-card home-fresh-card--(study|scheme)" href="${href.replace('.','\\.')}"`).test(block),`a card links to ${href}`);
assert(block.includes('<article class="home-fresh-card home-fresh-card--journal"')&&(block.match(/<a class="cl-open" href="\.\/changes\.html">/g)||[]).length===1,'the journal card links to ./changes.html once');
for(const f of ['research.html','mechanisms.html','changes.html'])assert(fs.existsSync('dist/'+f),`${f} exists`);
// Число розборів і посилання на останні розбори не розходяться з даними.
assert(block.includes(`${STUDIES.length} розборів`),`the card counts ${STUDIES.length} write-ups`);
for(const id of block.match(/research\.html#[a-z0-9-]+/g).map(x=>x.split('#')[1]))assert(STUDIES.some(s=>s.id===id),`the latest-link ${id} points at a real write-up`);
const grid=block.slice(block.indexOf('<div class="home-fresh-grid">'),block.indexOf('<ul class="home-fresh-latest"'));
// 2026-12-04: дві картки-посилання і стаття «Журнал»; у ній одне посилання на журнал і по посиланню на кожну показану зміну (різні адреси).
assert((block.match(/<a class="home-fresh-card /g)||[]).length===2&&(grid.match(/<a class="cl-open"/g)||[]).length===1&&(grid.match(/<a /g)||[]).length===2+1+(grid.match(/<li><a /g)||[]).length,'three cards, one control per destination'); // 2026-11-02 (T4): ті самі три картки, а в сітці рівно три посилання (карток-посилань усередині карток немає); посилання списку «Останні розбори» стоять поза сіткою
// Розміщення: у #categories, перед бібліотекою доказів; одна згадка стилю в головній.
assert(html.indexOf('<section class="home-fresh"')<html.indexOf('<section class="home-library-section"')&&html.indexOf('<section class="home-fresh"')>html.indexOf('id="start-here"'),'the block sits between the directions and the library');
// 2027-01-01: v=5 — зона дотику термінів щонайменше 44 × 44 (аудит головної).
assert(html.includes('./home-fresh.css?v=5'),'the stylesheet is linked with a version');
// Стилі: усе не менше 12 px, зона дотику термінів 44 px, рух вимикається, без сторонніх запитів.
assert(!/font-size:(9|10|11)px/.test(css),'no text under 12px in the new stylesheet');
assert(/\.start-eyebrow[^{]*\{font-size:12px!important\}/.test(css),'the 10–11 px eyebrows are raised to 12px');
assert(css.includes('.eua-term::after')&&css.includes('height:44px'),'glossary terms get a 44px touch area without changing the text');
assert(css.includes('prefers-reduced-motion')&&!/https?:\/\//.test(css),'motion can be turned off and nothing is requested from other sites');
assert(/\.home-fresh-fold>summary\{[^}]*min-height:64px/.test(css),'the disclosure summary remains a full-size touch target');
assert(!/<h1\b/.test(block),'the block adds no extra h1');
console.log('Home fresh block: three destinations, counts in sync, placement, 12px text, touch areas passed.');
