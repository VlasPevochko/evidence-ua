import assert from 'node:assert/strict';
import fs from 'node:fs';
import {products,PRODUCTS_CHECKED} from '../src/nutrition-diets/products.mjs';
import {evidence} from '../src/nutrition-diets/evidence.mjs';

// Що на тарілці (рішення власника 2026-12-12: «глибше, а не ширше», починаємо з дієт).
// Перелік переказує джерело, яким дієту визначали у випробуванні, а не вигадане меню.
// Середземноморська: 14 пунктів MEDAS (PREDIMED, PLoS One 2012, табл. 1), звірено з повним текстом.
const html=fs.readFileSync('dist/nutrition.html','utf8');
const section=html.slice(html.indexOf('<!-- EUA_NUTRITION_DIETS_START -->'),html.indexOf('<!-- EUA_NUTRITION_DIETS_END -->'));
const med=products.mediterranean;
assert.equal(med.source.href,'https://doi.org/10.1371/journal.pone.0043134','Mediterranean list cites the MEDAS paper');
assert.equal(PRODUCTS_CHECKED,'12.12.2026');
const eat=med.eat.join(' '),limit=med.limit.join(' '),excluded=med.excluded.join(' ');
// Пункти MEDAS: що їсти частіше.
for(const k of ['Оливкова олія','4 і більше столові ложки','Овочі','200 г','Фрукти','Бобові','150 г','Риба','Горіхи','30 г','Софрито','Курка'])assert(eat.includes(k),`eat list mentions ${k}`);
// Що обмежувати.
for(const k of ['Червоне м’ясо','Вершкове масло','газовані напої','випічка'])assert(limit.includes(k),`limit list mentions ${k}`);
// Вино з опитувальника свідомо не переносимо: це узгоджено з застереженнями картки.
assert(!/вино/i.test(eat+limit),'wine is not recommended or merely limited');
assert(excluded.includes('Вино')&&evidence.mediterranean.cautions[0].startsWith('Алкоголь ми не включаємо'),'wine is listed as excluded, matching the alcohol caution');
assert(med.note.includes('не меню')&&med.note.includes('Цільні злаки'),'the note says it is not a menu and is honest about whole grains');
// Немає обіцянок і вигаданих рівнів впевненості.
const text=JSON.stringify(products);
assert(!/гарантує|вилікує|допоможе схуднути|найкраща/i.test(text),'no promises');
assert(!/GRADE|рівень впевненості/i.test(text),'no invented confidence level');
// Блок видно в картці Середземноморської, перед результатами досліджень, і лише там, де є перелік.
const card=section.slice(section.indexOf('id="diet-mediterranean"'),section.indexOf('id="diet-dash"'));
assert(card.includes('data-diet-products="mediterranean"'),'Mediterranean card renders the products block');
assert(card.indexOf('data-diet-products')<card.indexOf('class="nd-evidence"'),'products come before the research block');
assert.equal((section.match(/data-diet-products=/g)||[]).length,Object.keys(products).length,'only diets with a sourced list show the block');
assert(card.includes('ЇСТИ ЧАСТІШЕ')&&card.includes('ОБМЕЖУВАТИ')&&card.includes('НЕ ВКЛЮЧАЄМО'),'three groups are labelled');
const css=fs.readFileSync('dist/nutrition-diets.css','utf8');
assert(/\.nd-products-grid\{[^}]*grid-template-columns/.test(css)&&/@media\(max-width:600px\)\{\.nd-products/.test(css),'products block has desktop and phone layouts');
assert(html.includes('nutrition-diets.css?v=95'),'stylesheet version was bumped');
console.log('nutrition-diet-products: ok');
