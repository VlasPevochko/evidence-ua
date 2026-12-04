// «Шкала змін» у рядку «Оновлення» (рішення власника 2026-12-04; src/platform/home-changes-timeline.mjs, docs/HOME_CHANGES_TIMELINE.md).
// Тест стежить, щоб шкала не розійшлася з журналом і лишалась чесною та зручною:
//   крапка на кожен запис журналу, стовпчик на кожен день, «з джерелами» лише там, де запис так позначено;
//   найновіший день показано без JavaScript, зі змінами-посиланнями на справжні сторінки;
//   повзунок і крапки стоять в одних і тих самих місцях (однакові формули в стилях), рух лише коли дозволено;
//   скрипт бере ту саму версію даних, що й сторінка журналу, і підключений лише на головній.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CHANGES,TAGS,SCIENCE} from '../dist/changes-data.js';
import {journalDays,dotPaths,stripHTML,signSVG,journalCardHTML,itemsHTML,dayHeadHTML,dayLabel,changesWord,daysWord,TAG_ORDER,VISIBLE_ITEMS,DATA_URL,STRIP} from '../src/platform/home-changes-timeline.mjs';
import {HOME_ONLY_SCRIPTS} from '../src/platform/article-pages.mjs';
import {unstampHome} from '../scripts/combined-source.mjs';

const records=CHANGES.flatMap(day=>day.items);
// 1. Дані: від старого дня до нового, усі записи на місці, нічого не вигадано.
const days=journalDays(CHANGES,TAGS);
assert.equal(days.length,CHANGES.length,'one column per journal day');
assert.deepEqual(days.map(day=>day.date),CHANGES.map(day=>day.date).reverse(),'oldest day on the left, newest on the right');
assert.equal(days.flatMap(day=>day.items).length,records.length,'every record is on the timeline');
assert.deepEqual(Object.keys(TAGS).sort(),[...TAG_ORDER].sort(),'the timeline knows every kind of the journal (Нове, Вигляд, Зручність)');
assert.throws(()=>journalDays([{date:'2026-12-01',items:[{tag:'rumour',science:'none',title:'x',href:'./index.html'}]}],TAGS),/unknown kind/,'an unknown kind stops the build');
assert.throws(()=>journalDays([{date:'2026-12-01',items:[records[0]]},{date:'2026-12-01',items:[records[1]]}],TAGS),/twice/,'a day listed twice stops the build');
assert.throws(()=>journalDays([{date:'1 грудня',items:[records[0]]}],TAGS),/YYYY-MM-DD/,'a date not in YYYY-MM-DD stops the build');
assert.throws(()=>journalDays([],TAGS),/empty/);

// 2. Крапки: одна на запис; кільце «з джерелами» лише в записів із науковою позначкою 'new'.
const parts=dotPaths(days,i=>i,k=>k);
const count=d=>(d.match(/h0/g)||[]).length;
assert.equal(count(parts.new)+count(parts.tool)+count(parts.look),records.length,'one dot per record');
for(const tag of TAG_ORDER)assert.equal(count(parts[tag]),records.filter(item=>item.tag===tag).length,`${TAGS[tag]}: as many dots as records of that kind`);
assert.equal(count(parts.src),records.filter(item=>item.science==='new').length,`«${SCIENCE.new}» only where the journal says so`);
// Нерухома шкала: стовпчик на день, найновіший день вибрано, назви місяців з даних, без тексту в SVG.
const strip=stripHTML(days);
assert(strip.includes(`--n:${days.length};--sel:${days.length-1};--h:${STRIP.height}px`),'one column per day, the newest selected');
assert(strip.includes(`viewBox="0 0 ${days.length-1} ${STRIP.height}" preserveAspectRatio="none"`),'columns sit at 0…n−1 across the width (where the slider steps are)');
const months=new Set(days.map(day=>day.date.slice(0,7)));
assert.equal((strip.match(/class="cl-month"/g)||[]).length,months.size,'one month label per month of the journal');
assert(!/<text\b/.test(strip+signSVG(days)),'no text inside the drawings');
assert(strip.includes('aria-hidden="true"')&&signSVG(days).includes('aria-hidden="true"'),'the drawings are decorative; the list and the slider carry the meaning');
const crowded=[{date:'2026-12-01',items:Array.from({length:20},()=>records[0])}];
assert.throws(()=>stripHTML(journalDays(crowded,TAGS)),/does not fit/,'a day too tall for the timeline stops the build instead of drawing outside it');

// 3. Картка без JavaScript: найновіший день, його зміни посиланнями на справжні сторінки, легенда лише з наявних видів, журнал.
const card=journalCardHTML(CHANGES,TAGS),newest=days.at(-1);
assert(card.includes(`Журнал · ${records.length} ${changesWord(records.length)}, ${days.length} ${daysWord(days.length)} оновлень`),'the count line comes from the data');
assert(card.includes(`<time datetime="${newest.date}">${dayLabel(newest.date)}</time>`),'the newest day is shown');
const links=[...card.matchAll(/<li><a href="([^"]+)">/g)].map(match=>match[1]);
assert.equal(links.length,Math.min(VISIBLE_ITEMS,newest.items.length),`up to ${VISIBLE_ITEMS} changes of the day are listed`);
for(const href of [...card.matchAll(/href="([^"]+)"/g)].map(match=>match[1]))assert(fs.existsSync('dist/'+href.replace('./','').split('#')[0].split('?')[0]),`${href} leads to a real page`);
assert(card.includes('<a class="cl-open" href="./changes.html"><span class="home-fresh-go">Відкрити журнал змін</span><span aria-hidden="true">&nbsp;→</span></a>'),'the whole journal is one link away, named like the other links of the block (tests/link-text.test.mjs)');
for(const tag of TAG_ORDER)assert.equal(card.includes(`<span><i class="cl-key cl-key--${tag}" aria-hidden="true"></i>${TAGS[tag]}</span>`),records.some(item=>item.tag===tag),`the legend lists «${TAGS[tag]}» only when the journal has it`);
assert.equal(card.includes('з джерелами'),records.some(item=>item.science==='new'));
const many={date:'2026-12-01',items:[records[0],records[1],records[2],records[3],records[4]]};
assert(dayHeadHTML(many).includes('<span class="cl-more">ще 2 у журналі</span>')&&!dayHeadHTML(many).includes('<a '),'the rest of a busy day is named as text: the journal has one link in the card');
assert.deepEqual([...itemsHTML(many).matchAll(/<span class="cl-t">([^<]*)</g)].map(m=>m[1]),many.items.slice(0,VISIBLE_ITEMS).map(item=>item.title.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')),'the changes of a day keep the journal order (newest first)');
assert.equal((itemsHTML(many).match(/<li>/g)||[]).length,VISIBLE_ITEMS);
assert.deepEqual([1,2,5,11,21,22,100].map(changesWord),['зміна','зміни','змін','змін','зміна','зміни','змін']);
assert.deepEqual([1,3,21].map(daysWord),['день','дні','день']);

// 4. Повзунок і крапки в одних місцях: та сама формула позиції в стилях, SVG відступає на пів повзунка; рух лише коли дозволено.
const css=fs.readFileSync('dist/home-changes-timeline.css','utf8');
assert(/\.cl-dots\{[^}]*left:calc\(var\(--th\)\/2\);width:calc\(100% - var\(--th\)\)/.test(css),'the dots span between the centres of the first and last slider steps');
for(const variable of ['--i','--sel'])assert(css.includes(`left:calc(var(--th)/2 + var(${variable})*(100% - var(--th))/(var(--n) - 1))`),`${variable === '--i' ? 'month labels' : 'the cursor'} use the slider step formula`);
assert(/::-webkit-slider-thumb\{[^}]*width:var\(--th\)/.test(css)&&/::-moz-range-thumb\{[^}]*width:var\(--th\)/.test(css),'the slider thumb is as wide as the inset');
assert(/@media \(prefers-reduced-motion:no-preference\)\{[^@]*\.cl-armed:not\(\.cl-enter\)/.test(css),'the timeline is hidden for its entrance only when motion is allowed and the script armed it');
assert(/@media print\{[^}]*\.cl-dots\{clip-path:none!important/.test(css),'print always shows the dots');
assert(!/font-size:(9|10|11)px|\b(9|10|11)px\/|https?:\/\//.test(css),'text not under 12 px, no third-party requests');
assert(/\.cl-items li\{[^}]*min-height:44px/.test(css)&&/\.cl-open\{[^}]*min-height:44px/.test(css),'links are at least 44 px tall');

// 5. Скрипт: копія джерела, та сама версія даних, що й сторінка журналу; на головній один раз, розбори його не вантажать.
const page=fs.readFileSync('dist/changes-page.js','utf8').match(/changes-data\.js\?v=\d+/)[0];
assert.equal(DATA_URL,'./'+page,'the timeline loads the journal version the journal page uses');
assert.equal(fs.readFileSync('dist/home-changes-timeline.js','utf8'),fs.readFileSync('src/platform/home-changes-timeline.mjs','utf8'),'dist/home-changes-timeline.js is the copy of the source (run node scripts/build-site.mjs)');
const home=unstampHome(fs.readFileSync('dist/index.html','utf8'));
assert.equal((home.match(/<script type="module" src="\.\/home-changes-timeline\.js\?v=\d+"><\/script>/g)||[]).length,1,'the home loads the module once');
assert.equal((home.match(/<link rel="stylesheet" href="\.\/home-changes-timeline\.css\?v=\d+">/g)||[]).length,1,'the home loads its styles once');
assert(home.includes(card),'the home carries the card the module builds from the journal');
assert(HOME_ONLY_SCRIPTS.includes('home-changes-timeline.js')&&!fs.readFileSync('dist/creatine.html','utf8').includes('home-changes-timeline.js'),'review pages do not load it');
const source=fs.readFileSync('src/platform/home-changes-timeline.mjs','utf8');
assert(source.includes("range.setAttribute('aria-label','День журналу змін')")&&source.includes("range.setAttribute('aria-valuetext',"),'the slider is named and reads out the day');
assert(source.includes("fold?.addEventListener('toggle',onToggle)"),'the journal data is loaded only when the row is open');
console.log(`Home changes timeline: ${records.length} records over ${days.length} days, newest ${newest.date}.`);
