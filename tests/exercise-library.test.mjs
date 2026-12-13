// Owner-selected Spectrum home (2026-10-27): refresh shared header/search cache parents; historical scientific fixtures stay unchanged.
// Follow-up audit fixes refresh shared imports; these wiring expectations follow the cache cascade.
// 2026-10-26 Muscle Lab guide: catalog/materials gained muscle units and search words → versions cascade (catalog/materials/tools/shell/directions/home-feedback 98→99, site-header 5→6, search 3→4).
// 2026-10-22: search finds supplements by topic (new keywords in platform-materials) → cascade: materials v84, search v2, header v4, tools v85, shell v97.
// Cache expectations updated for the scoped shared-header geometry fix.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

// dist/*.js are browser ES modules without a package.json, so run them from a temp ESM folder.
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'exercise-library-'));
fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
for (const file of ['exercises-data.js', 'exercises.js']) fs.copyFileSync(path.join('dist', file), path.join(temp, file));
const data = await import(pathToFileURL(path.join(temp, 'exercises-data.js')).href);
const lib = await import(pathToFileURL(path.join(temp, 'exercises.js')).href);
const {exercises, contentTypes, movementPatterns, bodyRegions, equipmentLabels, claimsPendingNote} = data;

// --- Data model -----------------------------------------------------------------
assert.equal(exercises.length, 12, 'The seed map defines twelve owner-recorded entries');
const unique = key => assert.equal(new Set(exercises.map(e => e[key])).size, exercises.length, `${key} must be unique`);
['id', 'slug', 'titleUk'].forEach(unique);
assert.equal(new Set(exercises.map(e => e.media.videoId)).size, exercises.length, 'Video ids must be unique');
// Canonical ids, slugs and videos from docs/EXERCISE_LIBRARY_SEED_MAP.md.
assert.deepEqual(exercises.map(e => [e.id, e.slug, e.media.videoId]), [
  ['exercise_dumbbell_row_bent_over', 'tyaha-hanteli-v-nahili', 'qrL6N-35QrE'],
  ['practice_scapular_activation_control', 'kontrol-lopatky', 'NDSyt1Ib89E'],
  ['practice_rotator_cuff_complex', 'rotatorna-manzheta-kompleks', 'MTdKHhtTRZQ'],
  ['practice_shoulder_scapula_mobility_complex', 'mobilnist-plecha-lopatky', 'HXc_N5WXAfw'],
  ['practice_chest_shoulder_girdle_context', 'hrudy-plechovyi-poyas', 'w2XC6Igeyyo'],
  ['practice_scapular_control_progression', 'progresiya-kontrolyu-lopatky', 'P6t_LAZCdqw'],
  ['practice_back_mobility_complex', 'spyna-mobilnist-kompleks', 'fg9Wpawsi9c'],
  ['exercise_back_strength_cobra_set', 'sylovyi-kompleks-spyna', '6Mxz9Raufy8'],
  ['practice_animal_flow_mobility', 'animal-flow-mobilnist', 'ZAt8wfSPpb4'],
  ['practice_animal_flow_integrated', 'animal-flow-intehrovanyi-rukh', 'dAOMp3ITOkw'],
  ['practice_general_movement_skills', 'rukhovyi-kompleks-navychky', 'EtyFaqzJ7_o'],
  ['screen_coordination_challenge', 'test-koordinatsiyi', 'hVHK4ncfr6A']
], 'ids, slugs and videos must match the seed map in order');
const typeCount = Object.fromEntries(Object.keys(contentTypes).map(t => [t, exercises.filter(e => e.contentType === t).length]));
assert.deepEqual(typeCount, {strength: 3, mobility: 3, movement_control: 3, coordination: 1, rehab_practice: 1, screen_or_test: 1});
// Old addresses from the first slice keep working.
assert.equal(lib.findExercise(exercises, 'tyaha-hanteli-v-nahyli').slug, 'tyaha-hanteli-v-nahili');
assert.equal(lib.findExercise(exercises, 'kompleks-rotatornoyi-manzhety').slug, 'rotatorna-manzheta-kompleks');
// The coordination entry is a challenge, never a diagnostic test (seed map §2.12).
const challenge = exercises.find(e => e.slug === 'test-koordinatsiyi');
assert(/не діагностичний/.test(challenge.shortDescriptionUk) && /не валідований клінічний скринінг/.test(challenge.movementNoteUk));
assert(challenge.limitationsUk.join(' ').includes('Не є медичним тестом'));

const atlasZones = ['brain', 'shoulder', 'spine', 'muscles', 'gut', 'knee'];
for (const e of exercises) {
  assert(/^[a-z0-9-]+$/.test(e.slug), `slug format: ${e.slug}`);
  assert(lib.isValidVideoId(e.media.videoId) && e.media.provider === 'youtube');
  assert(contentTypes[e.contentType], `known content type: ${e.contentType}`);
  e.movementPatterns.forEach(p => assert(movementPatterns[p], `known pattern ${p}`));
  e.bodyRegions.forEach(r => assert(bodyRegions[r], `known region ${r}`));
  e.equipment.forEach(q => assert(equipmentLabels[q], `known equipment ${q}`));
  e.atlasZones.forEach(z => assert(atlasZones.includes(z), `Atlas zone must reuse an existing identity: ${z}`));
  assert(e.shortDescriptionUk.length > 20 && e.jointActionsUk.length && e.primaryStructuresUk.length);
  assert(e.limitationsUk.length, 'Every entry carries a caution section');
  // Texts checked against the videos, but claims and medical review are still pending; no fake evidence.
  assert.equal(e.editorial.reviewStatus, 'video_checked');
  assert.equal(e.editorial.lastReviewed, '2026-10-18');
  assert.equal(e.editorial.claimReviewStatus, 'not_assessed');
  assert.deepEqual(e.relatedClaimIds, [], 'No Claim may be attached before it is reviewed');
  assert.deepEqual(e.relatedSourceIds, []);
}

// --- Language and safety rules (implementation pack §11) ----------------------------
const forbidden = ['виправляє поставу', 'лікує біль', 'прибирає защемлення', 'запобігає травмам', 'найкраща вправа', 'ідеальна техніка'];
const everyText = [
  JSON.stringify(data),
  fs.readFileSync('dist/exercises.html', 'utf8'),
  fs.readFileSync('dist/exercises.js', 'utf8')
].join('\n').toLocaleLowerCase('uk');
for (const phrase of forbidden) assert(!everyText.includes(phrase), `Forbidden claim wording: ${phrase}`);
assert(!/@[a-z0-9.-]+\.[a-z]{2,}/i.test(JSON.stringify(data)), 'No e-mail addresses in the data');

// --- Pure helpers ---------------------------------------------------------------
assert.equal(lib.filterExercises(exercises, {}).length, 12);
assert.deepEqual(lib.filterExercises(exercises, {q: 'ТЯГА'}).map(e => e.id), ['exercise_dumbbell_row_bent_over']);
assert.deepEqual(lib.filterExercises(exercises, {q: 'манжета'}).map(e => e.slug), ['rotatorna-manzheta-kompleks']);
assert.deepEqual(lib.filterExercises(exercises, {q: 'скапулярна активація'}).map(e => e.slug), ['kontrol-lopatky']);
assert.equal(lib.filterExercises(exercises, {region: 'shoulder'}).length, exercises.filter(e => e.bodyRegions.includes('shoulder')).length);
assert(lib.filterExercises(exercises, {region: 'shoulder'}).length >= 8);
assert.deepEqual(lib.filterExercises(exercises, {type: 'rehab_practice'}).map(e => e.slug), ['rotatorna-manzheta-kompleks']);
assert.equal(lib.filterExercises(exercises, {region: 'elbow'}).length, 1);
assert.equal(lib.filterExercises(exercises, {type: 'strength'}).length, 3);
assert.equal(lib.filterExercises(exercises, {q: 'animal flow'}).length, 2);
assert.equal(lib.filterExercises(exercises, {q: 'координац'}).length, 2);
assert.equal(lib.filterExercises(exercises, {q: 'zzzz'}).length, 0);
assert.equal(lib.findExercise(exercises, 'kontrol-lopatky').id, 'practice_scapular_activation_control');
assert.equal(lib.findExercise(exercises, 'nope'), null);
assert.deepEqual(lib.readState('?e=a&region=shoulder&q=x'), {slug: 'a', q: 'x', region: 'shoulder', type: '', pattern: '', equipment: '', view: '', sort: ''});
assert.equal(lib.writeState({q: 'тяга', region: 'shoulder'}), '?q=%D1%82%D1%8F%D0%B3%D0%B0&region=shoulder');
assert.equal(lib.writeState({}), '');
assert.equal(lib.writeState({view: 'type', sort: 'title'}), '?view=type&sort=title');
assert.deepEqual([lib.readState('?view=type&sort=title').view, lib.readState('?view=x&sort=y').view, lib.readState('?sort=y').sort], ['type', '', ''], 'Only known view/sort values are accepted');
assert.equal(lib.facetOptions(exercises, 'equipment', equipmentLabels).length, 1, 'Single-value facets are not worth a filter');
for (const e of exercises) for (const field of ['bodyRegions', 'movementPatterns']) assert(lib.facetOptions([e], field, {...bodyRegions, ...movementPatterns}).every(o => o.label !== o.value), 'Every facet value has a Ukrainian label');
assert.equal(lib.youtubeEmbedUrl('qrL6N-35QrE'), 'https://www.youtube-nocookie.com/embed/qrL6N-35QrE?autoplay=1&rel=0');
assert.equal(lib.youtubeWatchUrl('qrL6N-35QrE'), 'https://www.youtube.com/watch?v=qrL6N-35QrE');
for (const bad of ['', 'short', 'has space!!', 'a"><script>', null]) {
  assert.equal(lib.isValidVideoId(bad), false);
  assert.throws(() => lib.youtubeEmbedUrl(bad), /Invalid/);
}

// --- Rendering with a minimal DOM ---------------------------------------------------
class Node {
  constructor(tag) { this.tagName = tag; this.attrs = {}; this.children = []; this.listeners = {}; this._text = ''; this._value = undefined; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  append(...c) { this.children.push(...c); }
  replaceChildren(...c) { this.children = c; this._text = ''; }
  set textContent(v) { this.children = []; this._text = String(v); }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  set value(v) { this._value = v; }
  get value() { return this._value ?? this.attrs.value ?? ''; }
  addEventListener(t, f) { (this.listeners[t] ??= []).push(f); }
  fire(t) { for (const f of this.listeners[t] || []) f({preventDefault() {}}); }
  walk(fn) { fn(this); for (const c of this.children) c.walk?.(fn); }
  find(pred) { const out = []; this.walk(n => pred(n) && out.push(n)); return out; }
  querySelector(sel) { return this.find(n => sel.startsWith('#') && n.attrs.id === sel.slice(1))[0] || null; }
}
const doc = {createElement: tag => new Node(tag)};

const row = exercises[0];
const detail = lib.renderDetail(doc, row);
const headings = detail.find(n => n.tagName === 'h2').map(n => n.textContent);
assert.deepEqual(headings.slice(0, 5), ['Коротко', 'Що рухається', 'Анатомія', 'Як виконувати', 'Типові помилки']);
for (const required of ['Легше та складніше', 'Варіанти', 'Коли бути обережним', 'Докази', 'Дослідити тіло']) assert(headings.includes(required), `Missing section ${required}`);
assert.equal(detail.find(n => n.tagName === 'h1').length, 1, 'One h1 per detail view');
assert.equal(detail.find(n => n.tagName === 'header').length, 0, 'The shared shell injects navigation after every <header>; the detail must not contain one');
assert.equal(detail.find(n => n.attrs.class === 'ex-disclaimer').length, 0, 'The disclaimer lives once on the page, not in every detail');
const layers = detail.find(n => n.attrs['data-layer']).map(n => n.attrs['data-layer']);
for (const layer of ['facts', 'coaching', 'safety', 'evidence']) assert(layers.includes(layer), `Missing layer ${layer}`);
assert(detail.textContent.includes(claimsPendingNote), 'Shows the pending-claims note instead of a fake evidence score');
assert(detail.textContent.includes('звірено з відео') && detail.textContent.includes('не завершено'), 'Shows review status and its limits');
assert.equal(detail.find(n => n.tagName === 'iframe').length, 0, 'No YouTube request before the click');
const play = detail.find(n => n.attrs.class === 'ex-video-play')[0];
assert(play && play.attrs['aria-label'].includes(row.titleUk));
play.fire('click');
const frame = detail.find(n => n.tagName === 'iframe');
assert.equal(frame.length, 1);
assert(frame[0].attrs.src.startsWith('https://www.youtube-nocookie.com/embed/qrL6N-35QrE'));
assert(frame[0].attrs.title.includes(row.titleUk));
const ext = detail.find(n => n.tagName === 'a' && n.attrs.href === 'https://www.youtube.com/watch?v=qrL6N-35QrE')[0];
assert.equal(ext.attrs.rel, 'noopener noreferrer');
assert.equal(ext.attrs.target, '_blank');
const zoneLinks = detail.find(n => n.tagName === 'a' && String(n.attrs.href).startsWith('./atlas.html?zone='));
assert.deepEqual(zoneLinks.map(n => n.attrs.href), row.atlasZones.map(z => `./atlas.html?zone=${z}`), 'Links to every Atlas zone the exercise belongs to');
assert(zoneLinks[0].textContent.startsWith('Атлас:'));

// Selected author videos return to one concrete teaching destination. Other zone links stay available.
const expectedAnatomyLinks = {
  'kontrol-lopatky': ['./movement.html#lesson-shoulder', 'Як рухається лопатка'],
  'rotatorna-manzheta-kompleks': ['./atlas.html?zone=shoulder&tab=anatomy#atlas-detail', 'Анатомія плеча й ротаторної манжети'],
  'spyna-mobilnist-kompleks': ['./atlas.html?zone=spine&tab=anatomy#atlas-detail', 'Відділи хребта в Атласі']
};
for (const [slug,[href,label]] of Object.entries(expectedAnatomyLinks)) {
  const exercise=lib.findExercise(exercises,slug);
  assert.equal(exercise.media.author,'Vseslav Perekhrestenko');
  assert.equal(exercise.editorial.reviewStatus,'video_checked');
  assert.equal(exercise.editorial.claimReviewStatus,'not_assessed');
  const page=lib.renderDetail(doc,exercise);
  assert.equal(page.find(n=>n.tagName==='a' && n.attrs.href===href && n.textContent.includes(label)).length,1,slug);
  assert.deepEqual(exercise.relatedClaimIds,[]);
}


let changed = null;
const state = {q: '', region: '', type: '', pattern: '', equipment: ''};
const index = lib.renderIndex(doc, exercises, state, s => { changed = {...s}; });
assert.equal(changed, null, 'Initial render keeps the incoming URL, including learning-route state');
const results = () => index.querySelector('#ex-results').children;
assert.equal(results().length, 12);
assert(index.querySelector('#ex-count').textContent.includes('12'));
assert(index.querySelector('#ex-filter-region') && index.querySelector('#ex-filter-type') && index.querySelector('#ex-filter-pattern'));
assert.equal(index.querySelector('#ex-filter-equipment'), null, 'Equipment filter hidden while it has a single value');
const form = index.children[0];
index.querySelector('#ex-search').value = 'ротатор';
form.fire('input');
assert.equal(results().length, 1);
assert.equal(changed.q, 'ротатор');
index.querySelector('#ex-search').value = 'zzz';
form.fire('input');
assert.equal(results().length, 0);
assert(index.querySelector('#ex-count').textContent.includes('не знайдено'));
index.querySelector('#ex-search').value = '';
index.querySelector('#ex-filter-type').value = 'strength';
form.fire('change');
assert.equal(results().length, 3);
// Presentation: sorting and grouping never change which exercises are shown.
const titles = list => list.map(e => e.titleUk);
const byTitle = lib.arrangeExercises(exercises, {sort: 'title'}).map(e => e.item);
assert.deepEqual(titles(byTitle), titles([...exercises].sort((a, b) => a.titleUk.localeCompare(b.titleUk, 'uk'))), 'Sorting by title');
assert.equal(lib.arrangeExercises(exercises).length, 12, 'Default arrangement is the plain list');
const grouped = lib.arrangeExercises(exercises, {view: 'type'});
const groupHeadings = grouped.filter(e => e.group);
assert.deepEqual(groupHeadings.map(h => [h.group, h.count]), [['Силова', 3], ['Мобільність', 3], ['Контроль руху', 3], ['Координація', 1], ['Реабілітаційна практика', 1], ['Тест або скринінг', 1]]);
assert.equal(grouped.filter(e => e.item).length, 12, 'Grouping keeps every exercise exactly once');
assert.equal(new Set(grouped.filter(e => e.item).map(e => e.item.slug)).size, 12);
// 2026-12-05 (карусель): «Вигляд» і «Сортування» переїхали з окремого рядка у згорнутий блок «Фільтри й порядок» усередині форми, тож подію слухає форма.
index.querySelector('#ex-view').value = 'type';
form.fire('change');
// 2026-12-09 (колода): у колоді немає карток-заголовків груп; назва виду стоїть на кожній картці, проміжки між видами показує шкала.
assert.equal(results().length, 3, 'A type filter keeps its three cards and adds no heading card');
index.querySelector('#ex-filter-type').value = '';
form.fire('change');
assert.equal(results().length, 12, 'Grouped view orders the cards by type and adds no heading cards');
const groupedTypes = results().map(item => item.children[0].attrs['data-content-type']);
assert.equal(groupedTypes.filter((type, i) => type !== groupedTypes[i - 1]).length, new Set(groupedTypes).size, 'each type is one unbroken run of cards');
assert.equal(changed.view, 'type');
index.querySelector('#ex-view').value = '';
form.fire('change');
assert.equal(results().length, 12);
const cardLinks = index.find(n => n.tagName === 'a' && String(n.attrs.href).startsWith('./exercises.html?e='));
assert(cardLinks.length >= 1 && cardLinks.every(a => a.textContent.length));

// --- Carousel (рішення власника 2026-12-05: «думаю треба карусель зробити все ж таки») -------------------
// One control per action: the title is the only link of a card (the duplicate «Відкрити →» is gone; CSS stretches the title link over the card).
const cardNodes = index.find(n => n.attrs.class === 'ex-card');
assert.equal(cardNodes.length, 12);
for (const node of cardNodes) assert.equal(node.find(n => n.tagName === 'a').length, 1, 'one link per card');
assert.equal(index.find(n => n.attrs.class === 'ex-open').length, 0, 'no second «Відкрити →» link');
assert.equal(cardLinks.length, 12, 'one exercise, one address');
// Deck card (2026-12-09: «2 варіант», «треба кадр з відео»): кадр з відео автора зверху, вид, назва, опис і один рядок «Де працює».
// Кадр лежить на самому сайті (scripts/make-exercise-frames.py з src/exercises/frames/), тож до кліку нічого не йде на YouTube.
for (const [i, node] of cardNodes.entries()) {
  const frame = node.find(n => n.tagName === 'img');
  assert.equal(frame.length, 1, 'one frame per card');
  assert.equal(frame[0].attrs.class, 'ex-card-frame');
  assert.equal(frame[0].attrs.alt, '', 'the frame is decorative: the title link names the exercise');
  assert(/^\.\/exercise-frames\/[\w-]{11}\.webp$/.test(frame[0].attrs.src), `a local frame: ${frame[0].attrs.src}`);
  assert.equal(frame[0].attrs.loading, i < 4 ? 'eager' : 'lazy', 'the first cards of the deck load at once, the rest lazily');
  assert(frame[0].attrs.width === '405' && frame[0].attrs.height === '720', 'the frame reserves its space');
  assert.equal(node.find(n => n.attrs.class === 'ex-card-where').length, 1, 'regions as one plain line');
  // У справжньому DOM append() приймає рядок як текст; тестовий DOM зберігає його як є, тож дивимось на перший дочірній вузол.
  assert.equal(node.find(n => n.attrs.class === 'ex-card-where')[0].children[0], 'Де працює: ');
  assert.equal(node.find(n => n.attrs.class === 'ex-chips').length, 0, 'no button-like chips in a deck card');
  assert(data.contentTypes[node.attrs['data-content-type']], 'the card carries its type for the colour');
}
for (const exercise of exercises) {
  const src = lib.frameSrc(exercise);
  assert.equal(src, `./exercise-frames/${exercise.media.videoId}.webp`);
  const file = path.join('dist', src);
  assert(fs.existsSync(file), `frame file for ${exercise.slug}`);
  assert(fs.statSync(file).size < 70 * 1024, `${file} stays light (${fs.statSync(file).size} bytes)`);
  assert(fs.existsSync(`src/exercises/frames/${exercise.media.videoId}.jpg`), `the source frame of ${exercise.slug} is kept`);
}
assert.equal(lib.frameSrc({media: {videoId: 'not an id'}}), '', 'no frame for a broken id');
assert.equal(lib.frameSrc({}), '');
const deckRow = lib.findExercise(exercises, 'tyaha-hanteli-v-nahili');
assert.equal(lib.whereText(deckRow), deckRow.bodyRegions.map(key => bodyRegions[key]).join(', ').toLocaleLowerCase('uk'));
assert.equal(lib.equipmentText({equipment: []}), '');
assert.equal(lib.whereText({bodyRegions: ['unknown_key']}), 'unknown_key', 'an unknown key is shown as is, not dropped');
// The rail is the same list (#ex-results), focusable and named; the carousel region and its two buttons are announced.
const rail = index.querySelector('#ex-results');
assert.equal(rail.tagName, 'ul');
assert(rail.attrs['data-ex-rail'] === '' && rail.attrs.tabindex === '0' && /гортайте/.test(rail.attrs['aria-label']));
const carouselNode = index.find(n => n.attrs.class === 'ex-carousel')[0];
assert.equal(carouselNode.attrs['aria-roledescription'], 'карусель');
assert(carouselNode.children.includes(rail), 'the rail lives inside the carousel region');
const prevButton = index.find(n => n.attrs['data-ex-previous'] === '')[0], nextButton = index.find(n => n.attrs['data-ex-next'] === '')[0];
// 2026-12-09 (колода): кнопки кладуть зверху одну картку й на телефоні, і на комп'ютері, тож підписи в однині.
assert(prevButton.tagName === 'button' && prevButton.attrs.type === 'button' && prevButton.attrs['aria-label'] === 'Попередня вправа' && prevButton.attrs['aria-controls'] === 'ex-results');
assert(nextButton.tagName === 'button' && nextButton.attrs['aria-label'] === 'Наступна вправа' && nextButton.attrs['aria-controls'] === 'ex-results');
assert.equal(index.find(n => n.tagName === 'button').length, 2, 'only the two rail buttons; no extra controls');
// The scale is drawn from the results: one mark per exercise in the order shown, a gap where a type group begins.
const scaleNode = index.find(n => n.attrs.class === 'ex-scale')[0];
assert.equal(scaleNode.attrs['aria-hidden'], 'true', 'the scale repeats the counter visually; the counter is the text');
assert.equal(scaleNode.children.length, 12);
assert.deepEqual(scaleNode.children.map(n => n.attrs['data-i']), Array.from({length: 12}, (_, i) => String(i)));
assert.deepEqual(lib.railMarks(lib.arrangeExercises(exercises, {view: 'type'})).filter(m => m.gap).length, 5, 'six type groups, five gaps between them');
assert.deepEqual(lib.railMarks(lib.arrangeExercises(exercises.slice(0, 2))), [{index: 0, type: 'strength'}, {index: 1, type: 'movement_control'}]);
assert.deepEqual(lib.railMarks([]), []);
// Folded filters: the summary says how many choices are active; search stays outside the fold.
const filtersNode = index.find(n => n.tagName === 'details')[0];
assert.equal(filtersNode.attrs.class, 'ex-filters');
assert(filtersNode.find(n => n.attrs.id === 'ex-view').length && filtersNode.find(n => n.attrs.id === 'ex-sort').length && filtersNode.find(n => n.attrs.id === 'ex-filter-region').length);
assert.equal(filtersNode.find(n => n.attrs.id === 'ex-search').length, 0, 'search stays visible, outside the fold');
assert.equal(filtersNode.find(n => n.tagName === 'summary')[0].textContent, 'Фільтри й порядок', 'nothing is chosen at this point');
index.querySelector('#ex-filter-region').value = 'shoulder';
form.fire('change');
assert.equal(filtersNode.find(n => n.tagName === 'summary')[0].textContent, 'Фільтри й порядокобрано: 1');
assert.equal(scaleNode.children.length, results().length, 'the scale follows the filter');
index.querySelector('#ex-filter-region').value = '';
form.fire('change');
assert.equal(lib.activeFilterCount({}), 0);
assert.equal(lib.activeFilterCount({q: 'тяга'}), 0, 'search is not hidden in the fold, so it is not counted');
assert.equal(lib.activeFilterCount({region: 'knee', type: 'coordination', view: 'type', sort: 'title'}), 4);
// Open by default without a browser (wide screen); folded on a phone unless a filter is active (the URL may carry one from the Atlas).
const phoneWin = {matchMedia: query => ({matches: query === '(max-width: 640px)'})};
const folded = lib.renderIndex(doc, exercises, {q: ''}, null, {win: phoneWin});
assert.equal(folded.find(n => n.tagName === 'details')[0].attrs.open, undefined, 'phone: filters start folded');
const knee = lib.renderIndex(doc, exercises, {region: 'knee', type: 'coordination'}, null, {win: phoneWin});
assert.equal(knee.find(n => n.tagName === 'details')[0].attrs.open, '', 'phone: active filters are never folded away');
assert.equal(filtersNode.attrs.open, '', 'wide screen: open');
// Deck arithmetic (2026-12-09, «2 варіант»). visibleSpan і stepTarget прибрано разом із рядом карток: у колоді зверху завжди одна картка,
// тож «що видно» і «куди гортати» дає одне число, deckIndex. Рух у браузері перевіряє exerciseCarouselFlow.
const near = (a, b) => Math.abs(a - b) < 1e-9;
const top = lib.deckPose(0, 286);
assert(near(top.x, 0) && near(top.rotate, 0) && near(top.scale, 1) && top.opacity === 1 && top.onTop, 'the top card lies flat');
const second = lib.deckPose(1, 286);
assert(near(second.x, -286 + 12) && near(second.rotate, 1.8) && near(second.scale, 0.955) && second.opacity === 1 && !second.onTop, 'the next card is pulled back under the top one and peeks out');
assert.deepEqual(lib.deckPose(5, 286).opacity, 0, 'cards deep in the stack are not drawn');
assert(near(lib.deckPose(3.5, 286).rotate, lib.deckPose(3, 286).rotate), 'the fan stops at the third card');
assert(near(lib.deckPose(2, 286).x - lib.deckPose(2, 300).x, -2 * 286 + 2 * 300), 'the stack follows the measured step');
const gone = lib.deckPose(-1, 286);
assert(gone.opacity === 0 && !gone.onTop && gone.rotate < 0, 'a swiped card turns away and fades');
assert.equal(lib.deckPose(-0.3, 286).opacity, 1, 'the leaving card stays opaque (no see-through text) until it is mostly gone');
// Регресія 2026-12-09: ширина картки в частках пікселя лишала зверху картку на p ≈ −0,01, і вона переставала ловити дотик.
assert(lib.deckPose(-0.012, 286).onTop && lib.deckPose(0.4, 286).onTop && !lib.deckPose(-0.6, 286).onTop && !lib.deckPose(0.6, 286).onTop, 'on top within half a card either way');
assert.equal(lib.deckIndex(0, 286, 12), 0);
assert.equal(lib.deckIndex(286 * 3 + 100, 286, 12), 3, 'the nearest snapped card');
assert.equal(lib.deckIndex(286 * 3 + 160, 286, 12), 4);
assert.equal(lib.deckIndex(1e6, 286, 12), 11, 'never past the end');
assert.equal(lib.deckIndex(-20, 286, 12), 0, 'never before the start (overscroll)');
assert.equal(lib.deckIndex(500, 0, 12), 11, 'a zero step does not divide by zero');
assert.equal(lib.deckIndex(0, 286, 0), -1, 'no cards, no top card');
// Куди лягає свайп (2026-12-13): одна картка за свайп; швидкий рух або понад 15% картки веде на сусідню, менше повертає назад; краї не переходить.
assert.equal(lib.swipeTarget({start: 3, dx: -50, velocity: 0, step: 286, total: 12}), 4, 'a pull past 15% goes to the next card');
assert.equal(lib.swipeTarget({start: 3, dx: -30, velocity: 0, step: 286, total: 12}), 3, 'a small pull goes back');
assert.equal(lib.swipeTarget({start: 3, dx: 60, velocity: 0, step: 286, total: 12}), 2, 'a pull to the right goes to the previous card');
assert.equal(lib.swipeTarget({start: 3, dx: -20, velocity: -0.8, step: 286, total: 12}), 4, 'a quick flick goes on even if short');
assert.equal(lib.swipeTarget({start: 3, dx: -600, velocity: -2, step: 286, total: 12}), 4, 'never more than one card per swipe');
assert.equal(lib.swipeTarget({start: 11, dx: -200, velocity: -1, step: 286, total: 12}), 11, 'not past the end');
assert.equal(lib.swipeTarget({start: 0, dx: 200, velocity: 1, step: 286, total: 12}), 0, 'not before the start');
assert.equal(lib.swipeTarget({start: 0, dx: -50, step: 286, total: 0}), -1, 'no cards, no target');
assert(lib.easeOut(0) === 0 && lib.easeOut(1) === 1 && lib.easeOut(0.5) > 0.5 && lib.easeOut(2) === 1, 'the glide eases out and stops at its end');
assert.equal(lib.railCountText({first: 0, last: 0}, 12), '1 / 12');
assert.equal(lib.railCountText({first: 3, last: 5}, 12), '4–6 / 12');
assert.equal(lib.railCountText({first: -1, last: -1}, 0), '');
// Styles: a snapping deck, 44px+ buttons, cards under the stack ignore taps, reduced motion, print shows every card and hides the controls.
// 2026-12-09 (колода): одна ширина картки від ширини колоди (cqw, бо відсоток рахувався б від поля з відступами), картка прилипає до центру.
const exCss = fs.readFileSync('dist/exercises.css', 'utf8');
assert.match(exCss, /\.ex-carousel\{[^}]*container-type:inline-size/);
// 2026-12-13 (власник: на телефоні колода трусилась аж до нудоти): у режимі колоди стрічка сама не гортається (overflow hidden), сторінка
// гортається вгору-вниз (touch-action:pan-y), а скрипт рухає стрічку й стос в одному кадрі. Прилипання лишилось лише для зменшеного руху.
assert.match(exCss, /\.ex-grid\[data-ex-rail\]\{--ex-slide:min\(360px,80cqw\);[^}]*overflow-x:hidden[^}]*padding:20px calc\(\(100cqw - var\(--ex-slide\)\) \/ 2\) 26px;touch-action:pan-y;scroll-behavior:auto/);
assert(!/\.ex-grid\[data-ex-rail\]\{--ex-slide[^}]*scroll-snap-type/.test(exCss), 'the deck does not snap natively (the browser would move it a frame ahead of the stack)');
assert.match(exCss, /\.ex-card-item\{[^}]*scroll-snap-align:center;scroll-snap-stop:always/, 'reduced motion: one card per swipe, snapped to the centre');
assert.match(exCss, /\.ex-card-item\[data-deck-under\]\{pointer-events:none\}/, 'the tap belongs to the card on top');
assert.match(exCss, /\.ex-rail-btn\{[^}]*width:48px;height:48px/);
assert.match(exCss, /@media \(prefers-reduced-motion:reduce\)\{\.ex-grid\[data-ex-rail\]\{gap:12px;scroll-behavior:auto;overflow-x:auto;touch-action:auto;scroll-snap-type:x mandatory\}/, 'no motion: a flat native row with a gap that snaps');
assert.match(exCss, /@media print\{[^]*?\.ex-grid\[data-ex-rail\]\{display:grid;[^}]*overflow:visible[^}]*\}[^]*?\.ex-card\{transform:none!important;opacity:1!important[^]*?\.ex-card-frame\{display:none\}[^]*?\.ex-rail-bar,\.ex-filters\{display:none!important\}/);
// Кадр згасає донизу, а текст картки починається там, де кадр уже майже згас (контраст на кожній картці міряє Browser QA).
assert.match(exCss, /\.ex-card-frame\{[^}]*aspect-ratio:1\/1;object-fit:cover[^}]*mask-image:linear-gradient\(to bottom,#000 55%,transparent 92%\)/);
assert.match(exCss, /\.ex-card-body\{[^}]*margin-top:-30px/);
// Свій колір для кожного виду (рішення власника 2026-12-09: «давай поки колір хай так буде»): токен космосу з запасним значенням для «Зеленого».
// Лайм координації tokenize.mjs загортає ще й у var(--c-b9ef8f, …), як усі сосново-зелені літерали; регулярний вираз це допускає.
const typeHues = {strength: 'strength', mobility: 'mobility', movement_control: 'control', coordination: 'coordination', rehab_practice: 'rehab', screen_or_test: 'test'};
for (const [type, token] of Object.entries(typeHues)) {
  assert.match(exCss, new RegExp(`\\.ex-card\\[data-content-type=${type}\\]\\{--ex-hue:var\\(--ex-t-${token},(?:var\\(--c-[0-9a-f]{6},)?#[0-9a-f]{6}\\)+\\}`), `hue for ${type}`);
  assert(data.contentTypes[type], `${type} is a real content type`);
}
const cosmicExtras = fs.readFileSync('src/palette/cosmic-extras.css', 'utf8');
for (const token of Object.values(typeHues)) assert.match(cosmicExtras, new RegExp(`html:not\\(\\[data-palette="green"\\]\\)\\{[^}]*--ex-t-${token}:#`), `cosmic token --ex-t-${token}`);
assert(fs.readFileSync('dist/palette-cosmic.css', 'utf8').includes('--ex-t-strength:'), 'the palette build carries the deck colours');
assert.match(exCss, /\.ex-card-title a::after\{content:"";position:absolute;inset:0/, 'the title link covers the card');
assert.match(exCss, /\.ex-rail-btn\[aria-disabled=true\]/, 'the ends of the rail use aria-disabled, so focus stays on the button');
assert(!/\.ex-open\b/.test(exCss) && !/\.ex-toolbar\b/.test(exCss), 'no leftovers of the removed link and toolbar');
const exJs = fs.readFileSync('dist/exercises.js', 'utf8');
assert.match(exJs, /if \(still\(\)\) \{ track\.scrollTo\(\{left: Math\.max\(0, leftOf\(index\)\), behavior: 'auto'\}\)/, 'reduced motion: the deck jumps instead of gliding');
assert(!/behavior: 'smooth'/.test(exJs), 'no native smooth scrolling: the browser would move the rail ahead of the stack');
assert.match(exJs, /const place = left => \{\n    track\.scrollLeft = [^\n]*\n[^\n]*\n    update\(\);/, 'the rail and the stack move in the same frame');
assert.match(exJs, /addEventListener\('pointermove'/, 'a sideways pull moves the deck');
assert.match(exJs, /addEventListener\('wheel'[^]*?\{passive: false\}\)/, 'the trackpad moves the deck from the script');
assert.match(exJs, /addEventListener\('pointerdown', event => \{\n[^\n]*\n    dragged = false;\n    if \(still\(\)/, 'a new press (the mouse too) clears the swipe guard, so the click after a swipe never swallows the next one');
assert.match(exJs, /if \(dragged\) \{ event\.preventDefault\(\); event\.stopPropagation\(\)/, 'a swipe does not open the card under the finger');
assert.match(exJs, /if \(flat\) \{[^]*?face\.style\.transform = face\.style\.opacity = item\.style\.zIndex = ''/, 'reduced motion: no stack, no turn');
assert.match(exJs, /addEventListener\('focusin'/, 'Tab to a card under the stack brings it on top');
assert.match(exJs, /ArrowLeft[^\n]*ArrowRight[^\n]*Home[^\n]*End/, 'arrow keys, Home and End on the focused rail');

// --- Page and Atlas wiring ------------------------------------------------------
const html = fs.readFileSync('dist/exercises.html', 'utf8');
assert(html.includes('<html lang="uk">') && html.includes('<title>') && html.includes('id="exercise-app"'));
assert(html.includes('src="./exercises.js?v=13"') && html.includes('href="./exercises.css?v=13"')); // v7: pine recolour of the stylesheet; v9: colours moved to palette tokens (2026-10-31); v11: carousel (2026-12-05); v12: deck with video frames (2026-12-09); v13: calm deck moved by the script (2026-12-13)
assert(!/<iframe/i.test(html) && !/youtube/i.test(html.replace(/<noscript>[\s\S]*?<\/noscript>/g, '')), 'No YouTube resource in the static page');
for (const file of ['dist/exercises.css', 'dist/exercises.js', 'dist/exercises-data.js']) assert(fs.existsSync(file));
const atlasJs = fs.readFileSync('dist/atlas.js', 'utf8');
assert(atlasJs.includes('./exercises.html?region=shoulder'), 'Atlas shoulder training links to the library');
assert(/atlas\.js\?v=\d+/.test(fs.readFileSync('dist/atlas.html', 'utf8')), 'Atlas script is versioned so cached copies refresh');

// --- Site-wide discovery: shared navigation and the home header (same pattern as the Atlas) -----
const shellSource = fs.readFileSync('src/platform/shell.mjs', 'utf8');
const shellBuilt = fs.readFileSync('dist/platform-shell.js', 'utf8');
for (const shell of [shellSource, shellBuilt]) {
  assert(shell.includes('./exercises.html'), 'Shared shell links to the Exercise Library');
  // 2026-11-14 (рішення власника «так» на «прибрати дублі»): рядок під шапкою більше не дублює «Вправи» й «Атлас», бо вони є в меню шапки.
  // Посилання «Вправи» лишається в меню шапки (site-header), а функція exercisesLink у shell.mjs існує, але в рядок не підставляється.
  assert(shell.includes('eua-exercises-link') && !shell.includes('${exercisesLink(current)}'), 'Library link is not duplicated in the row under the header');
  assert(shell.includes('eua-home-exercises-entry'), 'Home header has a library entry');
}
const headerSource = fs.readFileSync('src/platform/site-header.mjs', 'utf8');
assert(/'Вправи','\.\/exercises\.html'/.test(headerSource) && /'Атлас','\.\/atlas\.html'/.test(headerSource), 'Library and Atlas stay one tap away in the header menu');
assert.equal(
  shellBuilt,
  // The shared header import is rewritten by the platform builder as well.
  // 2026-11-03 («Довіра»: сторінка «Про проєкт», спільне застереження): tools 106, header 17, shell 110 (лише версії в query-рядках).
  // 2026-11-02 (пошук у шапці головної, T7): materials 105 (слова «сном»), tools 105, header 16, search 14 (група «Розбори»). Змінились лише версії в query-рядках.
  // 2026-11-01 (пошук за ключовими словами): каскад версій через materials.mjs (materials 104, tools 104, directions 110, home-feedback 104, shell 107, search 12, header 14). Змінились лише версії в query-рядках.
  shellSource.replace("'./next-steps.mjs'", "'./platform-next-steps.js?v=6'").replace("'./terms.mjs'", "'./platform-terms.js?v=5'").replace("'./catalog.mjs'", "'./platform-catalog.js?v=103'").replace("'./quick-tools.mjs'", "'./platform-tools.js?v=111'").replace("'./site-header.mjs'", "'./site-header.js?v=23'"),
  'dist/platform-shell.js must match src/platform/shell.mjs as the platform build generates it'
);
assert(fs.readFileSync('dist/platform.css', 'utf8').includes('.eua-exercises-link'), 'Styles for the shared library link exist');
// EU-01 reuses exercises as learning-route steps; they are still not a new catalog area.
const {catalog} = await import('../src/platform/catalog.mjs');
assert(!catalog.areas.some(area => area.href?.includes('exercises.html')), 'The library is a practice entry, not a new top-level catalog direction');

fs.rmSync(temp, {recursive: true, force: true});

// --- Author experience, browsing and related exercises ------------------------------
// Optional field: when present it must be plain short statements without outcome promises.
const forbiddenExperience = ['лікує', 'вилікує', 'виправляє поставу', 'прибирає защемлення', 'запобігає травмам', 'гарантує', 'найкраща вправа', 'ідеальна техніка'];
for (const e of exercises) {
  const notes = e.authorExperienceUk ?? [];
  assert(Array.isArray(notes) && notes.every(n => typeof n === 'string' && n.trim().length > 10 && n.length <= 400), `authorExperienceUk shape: ${e.slug}`);
  for (const phrase of forbiddenExperience) assert(!notes.join(' ').toLocaleLowerCase('uk').includes(phrase), `Forbidden wording in author experience (${e.slug}): ${phrase}`);
}
assert(!detail.find(n => n.attrs['data-layer'] === 'experience').length, 'No experience block while the author has not supplied text');
const withExperience = {...row, authorExperienceUk: ['Використовую цю вправу в роботі з 2012 року як базову для верхньої частини спини.']};
const experienceDetail = lib.renderDetail(doc, withExperience);
assert.equal(experienceDetail.find(n => n.attrs['data-layer'] === 'experience').length, 1, 'Experience block appears when text is supplied');
assert(experienceDetail.textContent.includes('Практичний досвід автора') && experienceDetail.textContent.includes('а не результат дослідження'), 'Experience is labelled as practice, not research');
assert(!experienceDetail.find(n => n.attrs['data-layer'] === 'evidence')[0].textContent.includes('2012'), 'Experience never leaks into the evidence layer');

const around = lib.neighbours(exercises, exercises[0]);
assert.equal(around.previous.slug, exercises.at(-1).slug, 'Previous wraps to the last entry');
assert.equal(around.next.slug, exercises[1].slug);
assert.deepEqual(lib.neighbours(exercises, {}), {previous: null, next: null}, 'Unknown item has no neighbours');
for (const e of exercises) {
  const related = lib.relatedExercises(exercises, e);
  assert(related.length >= 1 && related.length <= 3 && !related.some(r => r.slug === e.slug), `Related list is sane for ${e.slug}`);
  assert.equal(new Set(related.map(r => r.slug)).size, related.length, 'No duplicates in the related list');
}
const progression = exercises.find(e => e.slug === 'progresiya-kontrolyu-lopatky');
assert.equal(lib.relatedExercises(exercises, progression)[0].slug, 'kontrol-lopatky', 'The closest relative of the scapular progression is scapular control');
assert.equal(detail.find(n => n.attrs.class === 'ex-pager').length, 1, 'Detail has previous/next navigation');
assert(detail.find(n => n.attrs.class === 'ex-related-list')[0].find(n => n.tagName === 'a').length >= 1, 'Detail lists related exercises');
const placeholder = lib.renderDetail(doc, row).find(n => n.attrs.class === 'ex-video-play')[0];
assert(placeholder.textContent.includes(row.titleUk) && placeholder.textContent.includes('YouTube завантажиться після натискання'), 'Video placeholder names the exercise and says nothing loads before the click');

const pageHtml = fs.readFileSync('dist/exercises.html', 'utf8');
assert(!/чернетк/i.test(pageHtml) && !/чернетк/i.test(fs.readFileSync('dist/exercises.js', 'utf8')), 'No stale draft wording once entries are video-checked');

console.log('Exercise library: 12 video-checked entries, data model, safe wording, filters, detail layers, click-to-load video and Atlas link passed.');
