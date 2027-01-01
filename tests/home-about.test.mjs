// Owner-selected Spectrum home (2026-10-27): refresh shared header/search cache parents; historical scientific fixtures stay unchanged.
// Follow-up audit fixes refresh shared imports; these wiring expectations follow the cache cascade.
// 2026-10-26 Muscle Lab guide: catalog/materials gained muscle units and search words → versions cascade (catalog/materials/tools/shell/directions/home-feedback 98→99, site-header 5→6, search 3→4).
// 2026-10-22: search finds supplements by topic (new keywords in platform-materials) → cascade: materials v84, search v2, header v4, tools v85, shell v97.
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Review correction requested by the owner: learning routes are visible outside About; overview and feedback remain folded.
const html=fs.readFileSync('dist/index.html','utf8'),css=fs.readFileSync('dist/home-about.css','utf8'),js=fs.readFileSync('dist/home-about.js','utf8');
// Аудит головної 2027-01, пункт 5: «Про сайт» і примітка стоять останніми, після «Бібліотеки доказів»; між групою й примітою тепер перенос рядка.
const group=html.match(/<details class="home-about" id="home-about">([\s\S]*?)<\/details>\s*<p class="start-status">/);
assert(html.indexOf('<details class="home-about" id="home-about">')>html.indexOf('<section class="home-library-section"'),'The service row comes after the evidence library');
assert(group,'The group wraps overview and feedback and ends before the status note');
assert(!group[1].includes('id="home-learning-paths"'), 'Learning routes must be outside About');
assert(!/<details class="home-about"[^>]*\sopen/.test(html),'The group starts folded');
for(const id of ['home-overview','home-feedback'])assert(group[1].includes(`id="${id}"`),`${id} stays inside the group with its id`);
const status='Статус наукового перегляду та межі пояснення вказано в кожному матеріалі.';
assert(html.includes(`<p class="start-status">${status}</p>`)&&!group[1].includes('start-status'),'The science status note stays visible outside the fold');
assert(html.includes('home-about.css?v=4')&&html.includes('home-about.js?v='),'Styles and script are wired');
assert(js.includes('MutationObserver')&&js.includes('hashchange'),'The group opens when a nested block is opened by script or by an anchor');
assert(/min-height:60px/.test(css)&&!/https?:\/\//.test(css+js),'Touch target and no third-party requests');
// The share tool is mounted inside the group by the shell, so no loose button remains under the cards.
const shell=fs.readFileSync('dist/platform-shell.js','utf8');
assert(shell.includes(".home-about-body")&&html.includes('platform-shell.js?v=115'),'The shell mounts the home tools inside the folded group'); // 2026-11-03 («Довіра»: сторінка «Про проєкт», спільне застереження): v=110. 2026-11-02 (пошук у шапці головної, T7): v=109 (шапка v=16, пошук v=14). 2026-11-02: v=108 (пошук по розділах сторінок: шапка v=15). 2026-11-01: v=107 (пошук за ключовими словами, каскад версій). 2026-10-31: версія піднята, бо стилі/оболонка переведені на токени кольору (палітра «космос / зелений»); зміст сторінки той самий
console.log('Home «Про сайт» group: folded, ids kept, status note visible, auto-opens for nested anchors passed.');
// 2026-11-14: Atlas anatomy search metadata requires a new shared-cache cascade; science fixtures stay unchanged.
