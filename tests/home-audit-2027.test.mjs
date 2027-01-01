// Аудит головної 2027-01-01 (рішення власника «Всі пункти»; docs/HOME_AUDIT_2027-01.md). Тест тримає кожне виправлення статично;
// те, що видно лише в браузері (контраст світлої теми, справжні зони дотику, клавіатура), перевіряють homeLightFlow і homeQualityFlow у Browser QA.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {unstampHome} from '../scripts/combined-source.mjs';
import {siteNoticeHTML} from '../src/platform/site-notice.mjs';

const read = file => fs.readFileSync(file, 'utf8');
const home = unstampHome(read('dist/index.html'));
const spectrumCss = read('dist/home-spectrum.css');

// 1. Світла тема: стрічка героя лишається під фільтром сторінки, а не розвертається назад у темну смугу.
assert(/html\[data-theme="light"\] body\[data-platform-area="home"\]:not\(\[data-route-view="article"\]\) \.spectrum-home \.spectrum-ribbon\{filter:none\}/.test(spectrumCss), 'the hero ribbon is exempt from the canvas re-inversion in the light theme');
assert(home.includes('home-spectrum.css?v=9'), 'the home stylesheet version was raised');

// 2. Статична шапка й підвал: без «прототипу», «Про проєкт» — посилання, яке працює без JavaScript; застереження одне.
assert(!/ПРОТОТИП|не продає істину/.test(home), 'the static footer no longer calls the site a prototype');
const staticHeader = home.slice(home.indexOf('<header class="home-header">'), home.indexOf('</header>') + 9);
for (const href of ['./directions.html', './nutrition.html', './creatine.html#pubmed-live', './specialist.html', './about.html']) assert(staticHeader.includes(`href="${href}"`), `the static header links to ${href}`);
assert(!/onclick=|<button class="headbtn"/.test(staticHeader), '«Про проєкт» is a plain link, not a button that needs a script');
assert(home.includes('<footer class="mission"><span>Evidence UA · Наука, здоров’я та рух</span><a href="./directions.html">Каталог матеріалів →</a></footer>'), 'the static footer matches the footer the script builds');
const navigation = read('dist/navigation-v17.js');
assert(navigation.includes('footer.append(brand, catalogLink);') && !/textContent = 'Інформаційні матеріали/.test(navigation), 'the footer script no longer repeats the disclaimer');
assert.equal((home.match(/class="eua-site-notice"/g) || []).length, 1, 'one disclaimer on the home');

// 3. Картинки: мініатюри кадрів ядра й легкі копії з srcset; стрічка героя вантажиться наперед лише на головній.
for (const area of ['muscle', 'cell', 'nutrition', 'supplements', 'movement', 'sleep']) {
  const file = `dist/home-lens-peek-${area}.webp`;
  assert(fs.existsSync(file) && fs.statSync(file).size < 6 * 1024, `${file} is a small thumbnail`);
  assert(home.includes(`src="./home-lens-peek-${area}.webp"`), `the lens core shows the ${area} thumbnail`);
}
const peekList = home.slice(home.indexOf('data-lens-peek'), home.indexOf('</ul>', home.indexOf('data-lens-peek')));
assert(!peekList.includes('card-art-'), 'the lens core no longer loads 1200 px pictures for 52 px frames');
assert(home.includes('srcset="./home-lens-core-480.webp 480w, ./home-lens-core-840.webp 840w"') && home.includes('srcset="./home-lens-nebula-800.webp 800w, ./home-lens-nebula-1360.webp 1360w"'), 'the lens core and nebula offer lighter copies');
assert.equal((home.match(/<link rel="preload" href="\.\/home-spectrum-ribbon\.webp" as="image" data-home-only>/g) || []).length, 1, 'the hero ribbon is preloaded on the home');
for (const article of ['creatine.html', 'supplement-vitd.html']) {
  const page = read('dist/' + article);
  assert(!page.includes('home-spectrum-ribbon.webp" as="image"'), `${article} does not preload the hero ribbon it never shows`);
  assert(!page.includes('class="home-skip"'), `${article} has no skip link to a hero it does not have`);
}

// 4. Доступність.
const body = home.slice(home.indexOf('<body'));
assert(/^<body[^>]*><!--[\s\S]*?--><a class="home-skip" href="#spectrum-title">Перейти до змісту<\/a>/.test(body), 'the skip link is the first thing in the body');
assert(home.includes('<h1 id="spectrum-title">'), 'the skip link target exists');
assert(read('src/platform/appearance.mjs').includes("'Аа — вигляд сайту: тема й розмір тексту'"), 'the «Аа» button name starts with its visible text');
assert(siteNoticeHTML().startsWith('<aside class="eua-site-notice" aria-label="Застереження">'), 'the disclaimer is a labelled landmark');
assert(/\.eua-term::after\{[^}]*width:max\(calc\(100% \+ 12px\),44px\);height:44px/.test(read('dist/home-fresh.css')), 'glossary terms get at least a 44 × 44 touch area');

// 6. Смужка маршруту: підпис є, дубль «Усі напрями» прибрано; вікно напрямів лишилось для «Напрями» в шапці.
assert(home.includes('<p class="spectrum-route-kicker">Маршрут крок за кроком</p>'), 'the route bar says what it is');
// На головній немає тексту дрібніше 12 px (homeFreshFlow); підпис смужки теж ≥ 12 px.
assert.match(fs.readFileSync('dist/home-spectrum.css','utf8'), /\.spectrum-route-kicker\{[^}]*font:500 (1[2-9]|[2-9]\d)px/, 'the route kicker is at least 12 px');
assert(!home.includes('spectrum-directions-trigger') && home.includes('id="spectrum-directions"'), 'the duplicate «Усі напрями» is gone, the directions dialog stays');

// 7. Картка якості: скрипт вимірів і потоки Browser QA на місці.
const qa = read('scripts/browser-qa/run.mjs');
assert(fs.existsSync('scripts/browser-qa/home-quality.mjs') && /async function homeQualityFlow/.test(qa) && /async function homeLightFlow/.test(qa), 'the home quality card and its browser checks exist');
console.log('Home audit 2027-01: light ribbon, static shell, lighter images, accessibility, route bar and quality card checks passed.');

// Пункт 5 (окремий PR-макет): один вигляд згорнутих рядків, порядок «старт → маршрути → … → службове».
{
  const home = fs.readFileSync('dist/index.html', 'utf8');
  const signs = fs.readFileSync('dist/home-row-signs.css', 'utf8');
  const at = s => home.indexOf(s);
  const order = ['<details class="home-examples">', '<details id="home-learning-paths">', '<details class="home-fresh-fold">', '<section class="home-library-section"', '<details class="home-about" id="home-about">', '<p class="start-status">'];
  order.forEach(s => assert.ok(at(s) > 0, `row present: ${s}`));
  for (let i = 1; i < order.length; i++) assert.ok(at(order[i - 1]) < at(order[i]), `rows keep the order: ${order[i - 1]} before ${order[i]}`);
  assert.ok(!home.includes('home-chapter-number'), 'the lone «02» is gone');
  assert.ok(at('<p class="start-status">') < at('</section><footer class="mission">') && at('<p class="start-status">') > at('<details class="home-about"'), 'the status note closes the list, inside #categories');
  assert.match(home, /<details class="home-examples"><summary><span class="home-row-text"><span class="home-row-title">З чого почати\?<\/span><small class="home-row-hint">/, '«З чого почати?» uses the shared title + hint markup');
  const rowSet = ':is(.home-examples,#home-learning-paths,#home-about,.home-fresh-fold,.home-library-fold)';
  assert.ok(signs.includes(`#categories ${rowSet}>summary{display:flex;align-items:center;gap:20px;min-height:88px`), 'all five rows share one summary size');
  assert.match(signs, /\.home-library-title\)\{display:block;margin:0;color:var\(--spectrum-text,#f1edf7\);font:400 26px\/1\.2 "Source Serif 4"/, 'all five titles share one serif size');
}
