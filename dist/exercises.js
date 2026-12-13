// Exercise Library — index and reusable detail template. All content comes from exercises-data.js.
// Rendering uses textContent only; the YouTube player is created after an explicit click.
import {
  exercises, contentTypes, movementPatterns, bodyRegions, equipmentLabels,
  reviewStatusLabels, claimsPendingNote
} from './exercises-data.js?v=5';

const atlasZoneLabels = {shoulder: 'Плече', spine: 'Хребет', muscles: 'М’язова система', knee: 'Коліно', brain: 'Мозок', gut: 'ШКТ'};
// Deeper destinations on already published pages, not evidence or treatment links.
const anatomyDestinations = new Map([
  ['kontrol-lopatky', {zone: 'shoulder', href: './movement.html#lesson-shoulder', text: 'Як рухається лопатка →'}],
  ['rotatorna-manzheta-kompleks', {zone: 'shoulder', href: './atlas.html?zone=shoulder&tab=anatomy#atlas-detail', text: 'Анатомія плеча й ротаторної манжети →'}],
  ['spyna-mobilnist-kompleks', {zone: 'spine', href: './atlas.html?zone=spine&tab=anatomy#atlas-detail', text: 'Відділи хребта в Атласі →'}]
]);

const norm = value => String(value ?? '').toLocaleLowerCase('uk').replace(/ё/g, 'е').trim();
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export const isValidVideoId = id => VIDEO_ID.test(String(id ?? ''));
export const youtubeEmbedUrl = id => {
  if (!isValidVideoId(id)) throw Error('Invalid YouTube video id');
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
};
export const youtubeWatchUrl = id => {
  if (!isValidVideoId(id)) throw Error('Invalid YouTube video id');
  return `https://www.youtube.com/watch?v=${id}`;
};

export function findExercise(list, slug) {
  return list.find(item => item.slug === slug || (item.legacySlugs || []).includes(slug)) || null;
}

// Neighbours in library order, wrapping around, so the visitor can browse without going back to the list.
export function neighbours(list, item) {
  const index = list.findIndex(other => other.slug === item.slug);
  if (index < 0 || list.length < 2) return {previous: null, next: null};
  return {previous: list[(index - 1 + list.length) % list.length], next: list[(index + 1) % list.length]};
}

// Related = shared body regions and movement patterns (patterns weigh more); stable order for ties.
export function relatedExercises(list, item, limit = 3) {
  const shared = (a, b) => a.filter(value => b.includes(value)).length;
  return list
    .filter(other => other.slug !== item.slug)
    .map((other, order) => ({
      other, order,
      score: shared(other.bodyRegions, item.bodyRegions) + 2 * shared(other.movementPatterns, item.movementPatterns) + (other.contentType === item.contentType ? 1 : 0)
    }))
    .filter(entry => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, limit)
    .map(entry => entry.other);
}

// Presentation order: optional sort by title, optional grouping by content type (group order follows contentTypes).
// Returns a flat list of {group} headings and {item} cards so the grid stays a single list.
export function arrangeExercises(list, {view = '', sort = ''} = {}) {
  const ordered = sort === 'title' ? [...list].sort((a, b) => a.titleUk.localeCompare(b.titleUk, 'uk')) : [...list];
  if (view !== 'type') return ordered.map(item => ({item}));
  const out = [];
  for (const type of Object.keys(contentTypes)) {
    const group = ordered.filter(item => item.contentType === type);
    if (!group.length) continue;
    out.push({group: contentTypes[type], count: group.length}, ...group.map(item => ({item})));
  }
  return out;
}

export function facetOptions(list, key, labels) {
  const values = new Map();
  for (const item of list) {
    const raw = item[key];
    for (const value of Array.isArray(raw) ? raw : [raw]) {
      if (value) values.set(value, labels[value] || value);
    }
  }
  return [...values].map(([value, label]) => ({value, label}));
}

export function filterExercises(list, {q = '', region = '', type = '', pattern = '', equipment = ''} = {}) {
  const needle = norm(q);
  return list.filter(item => {
    if (region && !(region === 'knee' ? item.atlasZones?.includes(region) : item.bodyRegions.includes(region))) return false;
    if (type && item.contentType !== type) return false;
    if (pattern && !item.movementPatterns.includes(pattern)) return false;
    if (equipment && !item.equipment.includes(equipment)) return false;
    if (!needle) return true;
    return [item.titleUk, item.titleEn, ...item.aliases].some(text => norm(text).includes(needle));
  });
}

export function readState(search) {
  const params = new URLSearchParams(search);
  return {
    slug: params.get('e') || '',
    q: params.get('q') || '',
    region: params.get('region') || '',
    type: params.get('type') || '',
    pattern: params.get('pattern') || '',
    equipment: params.get('equipment') || '',
    view: params.get('view') === 'type' ? 'type' : '',
    sort: params.get('sort') === 'title' ? 'title' : ''
  };
}

export function writeState(state) {
  const params = new URLSearchParams();
  for (const key of ['q', 'region', 'type', 'pattern', 'equipment', 'view', 'sort']) if (state[key]) params.set(key, state[key]);
  const text = params.toString();
  return text ? `?${text}` : '';
}

function el(doc, tag, attrs = {}, children = []) {
  const node = doc.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value == null) continue;
    if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) if (child) node.append(child);
  return node;
}

const chips = (doc, items, className = 'ex-chip') =>
  el(doc, 'ul', {class: 'ex-chips'}, items.map(text => el(doc, 'li', {class: className, text})));

function listSection(doc, id, title, layer, items, emptyText) {
  const body = items.length
    ? el(doc, 'ul', {class: 'ex-list'}, items.map(text => el(doc, 'li', {text})))
    : el(doc, 'p', {class: 'ex-muted', text: emptyText});
  return section(doc, id, title, layer, [body]);
}

const layerLabels = {
  facts: 'Опис руху та анатомія',
  coaching: 'Поради до виконання',
  safety: 'Безпека',
  experience: 'Досвід автора',
  evidence: 'Докази'
};

function section(doc, id, title, layer, content) {
  return el(doc, 'section', {class: 'ex-section', 'data-layer': layer, 'aria-labelledby': id}, [
    el(doc, 'p', {class: 'ex-layer', text: layerLabels[layer]}),
    el(doc, 'h2', {id, text: title}),
    ...content
  ]);
}

function videoBlock(doc, item) {
  const id = item.media.videoId;
  const watch = youtubeWatchUrl(id);
  const frame = el(doc, 'div', {class: 'ex-video', 'data-video-id': id});
  const play = el(doc, 'button', {
    type: 'button', class: 'ex-video-play',
    'aria-label': `Відтворити відео: ${item.titleUk}`
  }, [
    el(doc, 'span', {class: 'ex-video-icon', 'aria-hidden': 'true', text: '▶'}),
    el(doc, 'span', {class: 'ex-video-label', text: 'Відтворити відео'}),
    el(doc, 'span', {class: 'ex-video-title', text: item.titleUk}),
    el(doc, 'span', {class: 'ex-video-hint', text: `Автор відео: ${item.media.author} · YouTube завантажиться після натискання`})
  ]);
  play.addEventListener('click', () => {
    const iframe = el(doc, 'iframe', {
      src: youtubeEmbedUrl(id), title: `Відео: ${item.titleUk}`,
      allow: 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture',
      referrerpolicy: 'strict-origin-when-cross-origin', allowfullscreen: true
    });
    frame.replaceChildren(iframe);
  });
  frame.append(play);
  return el(doc, 'div', {class: 'ex-media'}, [
    frame,
    el(doc, 'p', {class: 'ex-media-note'}, [
      el(doc, 'span', {text: 'Відео завантажується з YouTube лише після натискання. '}),
      el(doc, 'a', {href: watch, target: '_blank', rel: 'noopener noreferrer', text: 'Відкрити на YouTube'}),
      el(doc, 'span', {text: ` · Автор відео: ${item.media.author}`})
    ])
  ]);
}

// Practitioner experience is shown only when the author supplied it, and is always labelled as such (not evidence).
function experienceSection(doc, item) {
  const notes = item.authorExperienceUk || [];
  if (!notes.length) return null;
  return section(doc, 'ex-experience', 'Практичний досвід автора', 'experience', [
    el(doc, 'ul', {class: 'ex-list'}, notes.map(text => el(doc, 'li', {text}))),
    el(doc, 'p', {class: 'ex-note', text: 'Це спостереження автора з практики, а не результат дослідження. Реакція на вправу індивідуальна.'})
  ]);
}

function pagerBlock(doc, item) {
  const {previous, next} = neighbours(exercises, item);
  if (!previous || !next) return null;
  const link = (target, label, className) => el(doc, 'a', {
    class: `ex-pager-link ${className}`, href: `./exercises.html?e=${encodeURIComponent(target.slug)}`
  }, [el(doc, 'span', {class: 'ex-pager-label', text: label}), el(doc, 'span', {class: 'ex-pager-title', text: target.titleUk})]);
  return el(doc, 'nav', {class: 'ex-pager', 'aria-label': 'Інші вправи'}, [
    link(previous, '← Попередня', 'ex-pager-prev'),
    link(next, 'Наступна →', 'ex-pager-next')
  ]);
}

function relatedBlock(doc, item) {
  const related = relatedExercises(exercises, item);
  if (!related.length) return null;
  return el(doc, 'section', {class: 'ex-related', 'aria-labelledby': 'ex-related-title'}, [
    el(doc, 'h2', {id: 'ex-related-title', text: 'Схожі вправи'}),
    el(doc, 'ul', {class: 'ex-related-list'}, related.map(other => el(doc, 'li', {}, [
      el(doc, 'a', {class: 'ex-link', href: `./exercises.html?e=${encodeURIComponent(other.slug)}`, text: other.titleUk}),
      el(doc, 'span', {class: 'ex-muted', text: ` · ${contentTypes[other.contentType] || other.contentType}`})
    ])))
  ]);
}

export function renderDetail(doc, item) {
  const anatomy = anatomyDestinations.get(item.slug);
  const status = reviewStatusLabels[item.editorial.reviewStatus] || item.editorial.reviewStatus;
  const claims = item.relatedClaimIds.length
    ? el(doc, 'ul', {class: 'ex-list'}, item.relatedClaimIds.map(text => el(doc, 'li', {text})))
    : el(doc, 'p', {class: 'ex-muted', text: claimsPendingNote});
  return el(doc, 'article', {class: 'ex-detail'}, [
    el(doc, 'nav', {class: 'ex-crumbs', 'aria-label': 'Шлях'}, [
      el(doc, 'a', {href: './exercises.html', text: 'Бібліотека вправ'}),
      el(doc, 'span', {'aria-hidden': 'true', text: ' / '}),
      el(doc, 'span', {text: item.titleUk})
    ]),
    el(doc, 'div', {class: 'ex-detail-head'}, [
      el(doc, 'p', {class: 'ex-eyebrow', text: contentTypes[item.contentType] || item.contentType}),
      el(doc, 'h1', {id: 'exercise-title', text: item.titleUk}),
      el(doc, 'p', {class: 'ex-status', text: status}),
      chips(doc, item.bodyRegions.map(r => bodyRegions[r] || r))
    ]),
    videoBlock(doc, item),
    section(doc, 'ex-short', 'Коротко', 'facts', [el(doc, 'p', {text: item.shortDescriptionUk})]),
    section(doc, 'ex-moves', 'Що рухається', 'facts', [
      el(doc, 'ul', {class: 'ex-list'}, item.jointActionsUk.map(text => el(doc, 'li', {text}))),
      el(doc, 'p', {class: 'ex-note', text: item.movementNoteUk})
    ]),
    section(doc, 'ex-anatomy', 'Анатомія', 'facts', [
      el(doc, 'h3', {text: 'Основні структури'}),
      el(doc, 'ul', {class: 'ex-list'}, item.primaryStructuresUk.map(text => el(doc, 'li', {text}))),
      item.secondaryStructuresUk.length ? el(doc, 'h3', {text: 'Допоміжні структури'}) : null,
      item.secondaryStructuresUk.length
        ? el(doc, 'ul', {class: 'ex-list'}, item.secondaryStructuresUk.map(text => el(doc, 'li', {text})))
        : null
    ]),
    listSection(doc, 'ex-cues', 'Як виконувати', 'coaching', item.techniqueCuesUk, 'Поради ще не додано.'),
    listSection(doc, 'ex-errors', 'Типові помилки', 'coaching', item.commonErrorsUk, 'Не додано.'),
    section(doc, 'ex-levels', 'Легше та складніше', 'coaching', [
      el(doc, 'h3', {text: 'Легше'}),
      el(doc, 'ul', {class: 'ex-list'}, item.regressionsUk.map(text => el(doc, 'li', {text}))),
      el(doc, 'h3', {text: 'Складніше'}),
      el(doc, 'ul', {class: 'ex-list'}, item.progressionsUk.map(text => el(doc, 'li', {text})))
    ]),
    item.variationsUk.length ? listSection(doc, 'ex-variations', 'Варіанти', 'coaching', item.variationsUk, '') : null,
    experienceSection(doc, item),
    listSection(doc, 'ex-care', 'Коли бути обережним', 'safety', item.limitationsUk, 'Не додано.'),
    section(doc, 'ex-evidence', 'Докази', 'evidence', [claims]),
    section(doc, 'ex-explore', 'Дослідити тіло', 'facts', [
      el(doc, 'ul', {class: 'ex-chips'}, (item.atlasZones.length ? item.atlasZones : [null]).map(zone => {
        const link = anatomy?.zone === zone ? anatomy : {
          href: zone ? `./atlas.html?zone=${encodeURIComponent(zone)}` : './atlas.html',
          text: zone ? `Атлас: ${atlasZoneLabels[zone] || zone} →` : 'Відкрити Атлас Evidence →'
        };
        return el(doc, 'li', {class: 'ex-chip'}, [
          el(doc, 'a', {class: 'ex-link', href: link.href, text: link.text})
        ]);
      })),
      el(doc, 'p', {class: 'ex-muted', text: 'Атлас показує області тіла, анатомію й навантаження. Він не ставить діагнозів.'})
    ]),
    pagerBlock(doc, item),
    relatedBlock(doc, item)
  ].filter(Boolean));
}

function selectControl(doc, id, label, options, value) {
  const select = el(doc, 'select', {id, name: id.replace('ex-filter-', '')}, [
    el(doc, 'option', {value: '', text: 'Усі'}),
    ...options.map(o => el(doc, 'option', {value: o.value, text: o.label, selected: o.value === value}))
  ]);
  select.value = value || '';
  return el(doc, 'label', {class: 'ex-field', for: id}, [el(doc, 'span', {text: label}), select]);
}

// A frame from the author's own video (decision 2026-12-09: «треба кадр з відео»). The file lies on the site
// (scripts/make-exercise-frames.py), so nothing is requested from YouTube before a click.
export const frameSrc = item => isValidVideoId(item?.media?.videoId) ? `./exercise-frames/${item.media.videoId}.webp` : '';
// «Де працює: плече, лопатка» — the regions and equipment as one plain line instead of button-like chips.
export const whereText = (item, labels = bodyRegions) =>
  (item?.bodyRegions || []).map(key => labels[key] || key).join(', ').toLocaleLowerCase('uk');
export const equipmentText = (item, labels = equipmentLabels) =>
  (item?.equipment || []).map(key => labels[key] || key).join(', ').toLocaleLowerCase('uk');

// One link per card (2026-12-05): the title link covers the whole card (CSS ::after), so «Відкрити →» no longer repeats it.
// Deck card (2026-12-09, «2 варіант»): the frame on top, the type in its own colour (CSS), the regions as one line.
function card(doc, item, index = 0) {
  const src = frameSrc(item);
  const kit = equipmentText(item);
  return el(doc, 'li', {class: 'ex-card-item'}, [
    el(doc, 'article', {class: 'ex-card', 'data-content-type': item.contentType}, [
      // The frame is decorative: the title link names the exercise. The first cards of the deck are on screen at once.
      src ? el(doc, 'img', {class: 'ex-card-frame', src, alt: '', width: '405', height: '720',
        loading: index < 4 ? 'eager' : 'lazy', decoding: 'async'}) : null,
      el(doc, 'div', {class: 'ex-card-body'}, [
        el(doc, 'p', {class: 'ex-eyebrow', text: contentTypes[item.contentType] || item.contentType}),
        el(doc, 'h2', {class: 'ex-card-title'}, [
          el(doc, 'a', {href: `./exercises.html?e=${encodeURIComponent(item.slug)}`, text: item.titleUk})
        ]),
        el(doc, 'p', {class: 'ex-card-text', text: item.shortDescriptionUk}),
        el(doc, 'p', {class: 'ex-card-where'}, [
          'Де працює: ', el(doc, 'span', {text: whereText(item)}),
          kit ? el(doc, 'br') : null, kit ? 'Обладнання: ' : null, kit ? el(doc, 'span', {text: kit}) : null
        ])
      ])
    ])
  ]);
}

// --- Carousel («думаю треба карусель зробити все ж таки», 2026-12-05) -----------------------
// Pure helpers, so the arithmetic is tested without a browser; the browser part is mountRail below.

// Number of non-default choices hidden in the folded «Фільтри й порядок» block (search stays visible).
export const activeFilterCount = state =>
  ['region', 'type', 'pattern', 'equipment', 'view', 'sort'].filter(key => state?.[key]).length;

// Scale under the rail: one mark per exercise in the order shown, a gap where a type group begins.
export function railMarks(entries) {
  const marks = [];
  let index = 0;
  for (const entry of entries) {
    if (entry.group) { if (marks.length) marks.push({gap: true}); continue; }
    marks.push({index: index++, type: entry.item.contentType});
  }
  return marks;
}

// --- Deck («2 варіант», 2026-12-09; like the cards effect of the Swiper library) -------------------
// The rail is still one list of cards laid out in a row (keys and screen readers work as before); since 2026-12-13 the script moves it
// (mountRail), and the pose pulls the cards still to come back under the top card, so they lie as a stack, and turns the swiped one away.
// p: the card's distance from the top card in cards (0 = on top, 1 = next, −1 = just swiped away); step: px between cards in the scroller.
export function deckPose(p, step) {
  if (p >= 0) {
    const q = Math.min(p, 3);
    return {x: -p * step + q * 12, rotate: q * 1.8, scale: 1 - q * 0.045, opacity: p > 3 ? Math.max(0, 4 - p) : 1, onTop: p < 0.5};
  }
  // The top card stays opaque while it leaves (no see-through text), then fades once it is mostly gone.
  // onTop is a half-card window on both sides: sub-pixel card widths leave the snapped card at p ≈ −0.01, and it must still take taps.
  return {x: p * 24, rotate: p * 7, scale: 1, opacity: Math.max(0, Math.min(1, (1 + p) / 0.4)), onTop: p > -0.5};
}

// The card on top for a scroll position (card i is in the centre at scrollLeft = i × step).
export const deckIndex = (scrollLeft, step, total) =>
  total < 1 ? -1 : Math.max(0, Math.min(total - 1, Math.round(scrollLeft / Math.max(1, step))));

export const railCountText = ({first, last}, total) =>
  first < 0 ? '' : first === last ? `${first + 1} / ${total}` : `${first + 1}–${last + 1} / ${total}`;

// Where a swipe lands (owner 2026-12-13: on a phone the deck shook so hard it made him feel sick). One card per swipe, as with the old
// scroll-snap-stop: a quick flick or a pull past 15% of a card goes one card on; anything less goes back to the card it started from.
// dx: finger travel in px (negative = leftwards = towards the next card); velocity: px per ms at release, same sign.
export function swipeTarget({start, dx, velocity = 0, step, total}) {
  if (total < 1) return -1;
  const pulled = -dx / Math.max(1, step);
  const flick = Math.abs(velocity) > 0.35 ? -Math.sign(velocity) : 0;
  const move = flick || (Math.abs(pulled) > 0.15 ? Math.sign(pulled) : 0);
  return Math.max(0, Math.min(total - 1, start + move));
}

// Ease-out for the deck's own glide (t from 0 to 1).
export const easeOut = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

// Browser behaviour of the deck: poses, counter, scale cursor, finger, wheel, buttons, keys, focus.
// Why the deck moves itself (2026-12-13): before, the browser scrolled the rail on its own thread and the script pulled the stack back one
// frame later, so on a phone the stack jumped back and forth with every swipe. Now the rail does not scroll natively in deck mode
// (overflow hidden, touch-action pan-y in exercises.css): the finger, the trackpad, the buttons and the keys set scrollLeft from the script,
// and the poses are drawn in the same frame, so the stack never trails the cards. Reduced motion keeps the plain native row with snapping.
function mountRail(win, {track, bar, previous, next, counter, scale}) {
  const reduce = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  const still = () => Boolean(reduce?.matches);
  let frame = 0;
  let glide = 0;
  let current = 0;
  const cards = () => [...track.children].filter(node => node.classList.contains('ex-card-item'));
  // Sub-pixel step (offsetLeft rounds, and the error grows card by card). The items themselves are never transformed, only their faces.
  const stepOf = list => list.length > 1
    ? list[1].getBoundingClientRect().left - list[0].getBoundingClientRect().left
    : Math.max(1, list[0]?.getBoundingClientRect().width || 1);
  const maxLeft = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const update = () => {
    frame = 0;
    const list = cards();
    const total = list.length;
    const step = stepOf(list);
    const flat = still();
    list.forEach((item, i) => {
      const face = item.firstElementChild;
      if (flat) {
        // No motion: a plain row of cards, nothing stacked or turned.
        face.style.transform = face.style.opacity = item.style.zIndex = '';
        item.removeAttribute('data-deck-under');
        return;
      }
      const pose = deckPose(i - track.scrollLeft / step, step);
      face.style.transform = `translateX(${pose.x.toFixed(1)}px) rotate(${pose.rotate.toFixed(2)}deg) scale(${pose.scale.toFixed(3)})`;
      face.style.opacity = pose.opacity.toFixed(3);
      item.style.zIndex = String(total - i);
      // Cards under the top one do not catch taps (the tap belongs to the card you see).
      item.toggleAttribute('data-deck-under', !pose.onTop);
    });
    bar.hidden = total < 2;
    if (bar.hidden) return;
    current = deckIndex(track.scrollLeft, step, total);
    counter.textContent = railCountText({first: current, last: current}, total);
    // aria-disabled instead of disabled: focus stays on the button at the end of the deck.
    previous.setAttribute('aria-disabled', String(current === 0));
    next.setAttribute('aria-disabled', String(current === total - 1));
    for (const mark of scale.children) mark.classList.toggle('is-on', mark.dataset.i === String(current));
  };
  const schedule = () => { if (!frame) frame = win.requestAnimationFrame(update); };
  // Move the rail and draw the stack in one go.
  const place = left => {
    track.scrollLeft = Math.max(0, Math.min(maxLeft(), left));
    if (frame) { win.cancelAnimationFrame?.(frame); frame = 0; }
    update();
  };
  const stop = () => { if (glide) { win.cancelAnimationFrame?.(glide); glide = 0; } };
  const glideTo = left => {
    stop();
    const from = track.scrollLeft, to = Math.max(0, Math.min(maxLeft(), left));
    if (still() || Math.abs(to - from) < 0.5) { place(to); return; }
    const duration = Math.min(460, 240 + Math.abs(to - from) * 0.25);
    const began = win.performance?.now?.() ?? Date.now();
    const tick = now => {
      const t = ((now ?? Date.now()) - began) / duration;
      place(from + (to - from) * easeOut(t));
      glide = t < 1 ? win.requestAnimationFrame(tick) : 0;
    };
    glide = win.requestAnimationFrame(tick);
  };
  const leftOf = index => {
    const list = cards();
    // The ends are exact (sub-pixel card positions must not leave the deck a pixel short of its start or end).
    return index >= list.length - 1 ? maxLeft() : index * stepOf(list);
  };
  const scrollToCard = (index, smooth = true) => {
    const list = cards();
    if (!list[index]) return;
    if (still()) { track.scrollTo({left: Math.max(0, leftOf(index)), behavior: 'auto'}); return; }
    if (smooth) glideTo(leftOf(index)); else { stop(); place(leftOf(index)); }
  };
  previous.addEventListener('click', () => { if (previous.getAttribute('aria-disabled') !== 'true') scrollToCard(current - 1); });
  next.addEventListener('click', () => { if (next.getAttribute('aria-disabled') !== 'true') scrollToCard(current + 1); });
  track.addEventListener('scroll', schedule, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.target !== track) return;
    const keys = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: cards().length - 1};
    if (event.key in keys) { event.preventDefault(); scrollToCard(Math.max(0, Math.min(cards().length - 1, keys[event.key]))); }
  });
  // Finger and pen. The page still scrolls up and down natively (touch-action: pan-y); a sideways pull moves the deck.
  let drag = null;
  let dragged = false;
  track.addEventListener('pointerdown', event => {
    // Any new press, the mouse's too, starts fresh: the click after a swipe is swallowed, never the next tap or click.
    dragged = false;
    if (still() || event.pointerType === 'mouse' || !event.isPrimary) return;
    stop();
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: track.scrollLeft, start: current, moving: false, last: [[event.timeStamp, event.clientX]]};
  });
  track.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moving) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) < 8) return;
      drag.moving = dragged = true;
      try { track.setPointerCapture(event.pointerId); } catch { /* synthetic or finished pointer */ }
    }
    drag.last.push([event.timeStamp, event.clientX]);
    if (drag.last.length > 6) drag.last.shift();
    place(drag.left - dx);
  });
  const release = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const {moving, last, x, start} = drag;
    drag = null;
    if (!moving) return;
    // A phone sends no click after a pan, so the guard stands only for the click that would end this pull.
    win.setTimeout?.(() => { dragged = false; }, 400);
    const [[t0, x0]] = last, [t1, x1] = last[last.length - 1];
    const velocity = event.type === 'pointercancel' || t1 - t0 < 1 ? 0 : (x1 - x0) / (t1 - t0);
    const target = swipeTarget({start, dx: event.clientX - x, velocity, step: stepOf(cards()), total: cards().length});
    glideTo(leftOf(target));
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  // A pull is not a tap: the link under the finger does not open after a swipe.
  track.addEventListener('click', event => { if (dragged) { event.preventDefault(); event.stopPropagation(); dragged = false; } }, true);
  // Trackpad and Shift + wheel: sideways scrolling moves the deck directly, then it settles on the nearest card.
  let settle = 0;
  track.addEventListener('wheel', event => {
    if (still()) return;
    const dx = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.shiftKey ? event.deltaY : 0;
    if (!dx) return;
    event.preventDefault();
    stop();
    place(track.scrollLeft + dx * (event.deltaMode === 1 ? 16 : 1));
    win.clearTimeout?.(settle);
    settle = win.setTimeout?.(() => scrollToCard(deckIndex(track.scrollLeft, stepOf(cards()), cards().length)), 140);
  }, {passive: false});
  // Tab to a card under the stack brings it on top.
  track.addEventListener('focusin', event => {
    const index = cards().indexOf(event.target.closest?.('.ex-card-item'));
    if (index >= 0 && index !== current) scrollToCard(index, false);
  });
  win.addEventListener('resize', schedule, {passive: true});
  reduce?.addEventListener?.('change', schedule);
  return {
    // New results start at the top of the deck.
    reset() { stop(); track.scrollLeft = 0; current = 0; schedule(); },
    update: schedule
  };
}

export function renderIndex(doc, list, state, onChange, {win} = {}) {
  const regionOptions = facetOptions(list, 'bodyRegions', bodyRegions);
  // Related Atlas material is a browsing association, not a claim that the exercise targets the knee.
  if (list.some(item => item.atlasZones?.includes('knee'))) regionOptions.push({value:'knee',label:bodyRegions.knee});
  const fields = [
    ['ex-filter-region', 'Область тіла', regionOptions, 'region'],
    ['ex-filter-type', 'Тип', facetOptions(list, 'contentType', contentTypes), 'type'],
    ['ex-filter-pattern', 'Рух', facetOptions(list, 'movementPatterns', movementPatterns), 'pattern'],
    ['ex-filter-equipment', 'Обладнання', facetOptions(list, 'equipment', equipmentLabels), 'equipment']
  ].filter(([, , options]) => options.length > 1);

  const search = el(doc, 'input', {
    id: 'ex-search', type: 'search', name: 'q', autocomplete: 'off',
    placeholder: 'Назва або псевдонім', value: state.q || ''
  });
  const status = el(doc, 'p', {class: 'ex-count', id: 'ex-count', role: 'status', 'aria-live': 'polite'});
  const viewSelect = el(doc, 'select', {id: 'ex-view', name: 'view'}, [
    el(doc, 'option', {value: '', text: 'Усі разом'}),
    el(doc, 'option', {value: 'type', text: 'За типом'})
  ]);
  viewSelect.value = state.view || '';
  const sortSelect = el(doc, 'select', {id: 'ex-sort', name: 'sort'}, [
    el(doc, 'option', {value: '', text: 'Як у бібліотеці'}),
    el(doc, 'option', {value: 'title', text: 'За назвою А–Я'})
  ]);
  sortSelect.value = state.sort || '';
  // Filters and order are folded on a phone, so the exercises reach the first screen; open when something is chosen or the screen is wide.
  const compact = Boolean(win?.matchMedia?.('(max-width: 640px)').matches);
  const chosen = el(doc, 'span', {class: 'ex-filters-count'});
  const filters = el(doc, 'details', {class: 'ex-filters', open: activeFilterCount(state) > 0 || !compact}, [
    el(doc, 'summary', {}, [el(doc, 'span', {text: 'Фільтри й порядок'}), chosen]),
    el(doc, 'div', {class: 'ex-filters-body'}, [
      ...fields.map(([id, label, options, key]) => selectControl(doc, id, label, options, state[key])),
      el(doc, 'label', {class: 'ex-field', for: 'ex-view'}, [el(doc, 'span', {text: 'Вигляд'}), viewSelect]),
      el(doc, 'label', {class: 'ex-field', for: 'ex-sort'}, [el(doc, 'span', {text: 'Сортування'}), sortSelect])
    ])
  ]);
  const controls = el(doc, 'form', {class: 'ex-controls', role: 'search', 'aria-label': 'Пошук і фільтри вправ'}, [
    el(doc, 'label', {class: 'ex-field ex-field--search', for: 'ex-search'}, [el(doc, 'span', {text: 'Пошук'}), search]),
    filters
  ]);
  controls.addEventListener('submit', event => event.preventDefault());

  // The deck is still one list of cards; it scrolls sideways and snaps one card to the centre. In the grouped view the cards
  // follow their type (its name is on every card) and the scale under the deck leaves a gap where a type begins.
  const results = el(doc, 'ul', {class: 'ex-grid', id: 'ex-results', 'data-ex-rail': true, tabindex: '0',
    'aria-label': 'Вправи: гортайте вбік або стрілками'});
  const previous = el(doc, 'button', {type: 'button', class: 'ex-rail-btn', 'data-ex-previous': true, 'aria-controls': 'ex-results', 'aria-label': 'Попередня вправа'}, [
    el(doc, 'span', {'aria-hidden': 'true', text: '←'})
  ]);
  const next = el(doc, 'button', {type: 'button', class: 'ex-rail-btn', 'data-ex-next': true, 'aria-controls': 'ex-results', 'aria-label': 'Наступна вправа'}, [
    el(doc, 'span', {'aria-hidden': 'true', text: '→'})
  ]);
  const scale = el(doc, 'div', {class: 'ex-scale', 'aria-hidden': 'true'});
  const counter = el(doc, 'p', {class: 'ex-rail-count', 'data-ex-count': true});
  const bar = el(doc, 'div', {class: 'ex-rail-bar'}, [previous, scale, counter, next]);
  const carousel = el(doc, 'section', {class: 'ex-carousel', 'aria-roledescription': 'карусель', 'aria-label': 'Вправи'}, [results, bar]);

  let rail = null;
  const draw = (reflect = true) => {
    const current = {...state, q: search.value};
    for (const [id, , , key] of fields) current[key] = controls.querySelector(`#${id}`).value;
    current.view = viewSelect.value;
    current.sort = sortSelect.value;
    Object.assign(state, current);
    const found = filterExercises(list, state);
    const arranged = arrangeExercises(found, state);
    results.replaceChildren(...arranged.filter(entry => entry.item).map((entry, index) => card(doc, entry.item, index)));
    scale.replaceChildren(...railMarks(arranged).map(mark => mark.gap
      ? el(doc, 'span', {class: 'ex-mark ex-mark--gap'})
      : el(doc, 'span', {class: 'ex-mark', 'data-i': String(mark.index), 'data-content-type': mark.type})));
    counter.textContent = railCountText({first: found.length ? 0 : -1, last: found.length ? 0 : -1}, found.length);
    const count = activeFilterCount(state);
    chosen.textContent = count ? `обрано: ${count}` : '';
    status.textContent = found.length
      ? `Знайдено вправ: ${found.length}`
      : 'За цими умовами вправ не знайдено. Змініть пошук або фільтри.';
    rail?.reset();
    if (reflect) onChange?.(state);
  };
  controls.addEventListener('input', draw);
  controls.addEventListener('change', draw);
  // The initial list is derived from the URL. Do not rewrite it and erase learning progress.
  draw(false);
  if (win?.requestAnimationFrame) {
    rail = mountRail(win, {track: results, bar, previous, next, counter, scale});
    win.requestAnimationFrame(rail.update);
  }
  return el(doc, 'div', {class: 'ex-index'}, [controls, status, carousel]);
}

export function mountExerciseLibrary(doc = document, win = window) {
  const root = doc.getElementById('exercise-app');
  if (!root) return;
  const state = readState(win.location.search);
  const item = state.slug ? findExercise(exercises, state.slug) : null;
  const intro = doc.getElementById('exercise-intro');

  if (state.slug && !item) {
    intro?.setAttribute('hidden', '');
    root.replaceChildren(el(doc, 'section', {class: 'ex-missing', 'aria-labelledby': 'exercise-title'}, [
      el(doc, 'h1', {id: 'exercise-title', text: 'Вправу не знайдено'}),
      el(doc, 'p', {text: 'Можливо, посилання застаріло.'}),
      el(doc, 'a', {class: 'ex-link', href: './exercises.html', text: 'До бібліотеки вправ →'})
    ]));
    doc.title = 'Вправу не знайдено — Evidence UA';
    return;
  }
  if (item) {
    // Old shared links keep working and are rewritten to the canonical address.
    if (item.slug !== state.slug) win.history?.replaceState?.(null, '', `./exercises.html?e=${encodeURIComponent(item.slug)}`);
    intro?.setAttribute('hidden', '');
    root.replaceChildren(renderDetail(doc, item));
    doc.title = `${item.titleUk} — Бібліотека вправ — Evidence UA`;
    return;
  }
  root.replaceChildren(renderIndex(doc, exercises, state, next => {
    win.history?.replaceState?.(null, '', `./exercises.html${writeState(next)}`);
    win.dispatchEvent?.(new Event('eua:locationchange'));
  }, {win}));
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') mountExerciseLibrary();
