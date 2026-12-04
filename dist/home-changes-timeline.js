// «Шкала змін» у рядку «Оновлення» на головній (рішення власника 2026-12-04, «Все так, дуже класно»; docs/HOME_CHANGES_TIMELINE.md).
// Кожен запис журналу (dist/changes-data.js) — крапка, кожен день — стовпчик, від найстарішого дня ліворуч до найновішого праворуч.
// Форма крапки = вид зміни: ● «Нове», ○ «Вигляд», ■ «Зручність»; рожеве кільце = «новий зміст, джерела на сторінці» (science: 'new').
// Це підрахунок записів журналу, а не оцінка: висота стовпчика нічого не каже про важливість чи якість змін.
//
// Без JavaScript картка повна й нерухома: шкала (SVG, збирає збірка), найновіший день зі змінами-посиланнями, легенда, «Відкрити журнал змін».
// Скрипт додає один контроль — нативний повзунок по днях (дотик, мишка, стрілки клавіатури; читач екрана чує «4 грудня: 3 зміни»)
// і міняє список під шкалою. Дані журналу він довантажує лише коли рядок «Оновлення» відкрито (до того вони не потрібні).
// Той самий малюнок крапок, лише дрібніший, стоїть знаком згорнутого рядка (signSVG; рішення власника «3», 2026-12-04).
// Модуль чистий: розмітку збирає збірка (scripts/build-platform.mjs через src/platform/home-fresh.mjs), а mountChangesTimeline
// працює в браузері. Збірка копіює його в dist/home-changes-timeline.js і ставить версію даних журналу з dist/changes-page.js.

export const TAG_ORDER=['new','tool','look']; // знизу вгору в стовпчику дня
export const MONTHS=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
export const MONTHS_SHORT=['січ.','лют.','берез.','квіт.','трав.','черв.','лип.','серп.','верес.','жовт.','листоп.','груд.'];
export const DATA_URL='./changes-data.js?v=37';
// Шкала: висота й крок крапок у пікселях; знизу місце під лінію й назви місяців.
export const STRIP={height:150,base:120,step:9,dot:7};
// Знак рядка (як інші знаки рядків головної: 132 × 48).
export const SIGN={width:132,height:48,base:44,step:3.4,dot:2.6,pad:5};
export const VISIBLE_ITEMS=3;

const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const r1=value=>Math.round(value*10)/10;

export function dayLabel(iso){
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if(!match||Number(match[2])<1||Number(match[2])>12)throw new Error(`The journal date must be YYYY-MM-DD, got ${JSON.stringify(iso)}`);
  return `${Number(match[3])} ${MONTHS[Number(match[2])-1]}`;
}
export const changesWord=count=>({one:'зміна',few:'зміни',many:'змін'})[new Intl.PluralRules('uk').select(count)]||'змін';
export const daysWord=count=>({one:'день',few:'дні',many:'днів'})[new Intl.PluralRules('uk').select(count)]||'днів';

// Журнал іде від нового дня до старого; шкала — від старого до нового. Записи дня згруповано за видом (TAG_ORDER), щоб стовпчик читався.
export function journalDays(changes,tags){
  if(!Array.isArray(changes)||!changes.length)throw new Error('The journal is empty');
  const days=[...changes].map(group=>{
    dayLabel(group.date);
    if(!Array.isArray(group.items)||!group.items.length)throw new Error(`The journal day ${group.date} has no records`);
    for(const item of group.items)if(!TAG_ORDER.includes(item.tag)||(tags&&!tags[item.tag]))throw new Error(`The journal record «${item.title}» has an unknown kind «${item.tag}» (the timeline knows ${TAG_ORDER.join(', ')})`);
    return {date:group.date,items:group.items.map(({tag,science,title,href})=>({tag,science,title,href}))};
  }).sort((a,b)=>a.date.localeCompare(b.date));
  for(let i=1;i<days.length;i++)if(days[i].date===days[i-1].date)throw new Error(`The journal has the day ${days[i].date} twice`);
  return days;
}
const stacked=items=>TAG_ORDER.flatMap(tag=>items.filter(item=>item.tag===tag));

// Крапки як шляхи з нульових відрізків (кінці ліній круглі чи квадратні): кілька байтів на крапку, усі одного розміру.
// x(i) — стовпчик дня, y(k) — місце k-ї крапки знизу. Кільце «Вигляд» — крапка, у яку вписана менша крапка кольору тла.
export function dotPaths(days,x,y){
  const parts={new:'',tool:'',look:'',src:''};
  days.forEach((day,i)=>stacked(day.items).forEach((item,k)=>{
    const point=`M${r1(x(i))} ${r1(y(k))}h0`;
    parts[item.tag]+=point;
    if(item.science==='new')parts.src+=point;
  }));
  return parts;
}
function pathsSVG(parts,{dot,ring}){
  const path=(cls,d,width)=>d?`<path class="${cls}" d="${d}" stroke-width="${width}"/>`:'';
  return path('cl-p-src',parts.src,dot+ring)+path('cl-p-src-gap',parts.src,dot+ring*.45)+path('cl-p-new',parts.new,dot)+path('cl-p-tool',parts.tool,dot*.9)+path('cl-p-look',parts.look,dot)+path('cl-p-hole',parts.look,dot*.42);
}

// Знак згорнутого рядка «Оновлення»: той самий ритм днів, дрібно.
export function signSVG(days){
  const {width,height,base,step,dot,pad}=SIGN,n=days.length;
  const x=i=>n===1?width/2:pad+i*(width-2*pad)/(n-1),y=k=>base-dot/2-k*step;
  const tallest=Math.max(...days.map(day=>day.items.length));
  if(base-dot-(tallest-1)*step<0)throw new Error(`A day with ${tallest} records does not fit the row sign; make SIGN.step smaller`);
  return `<svg class="hs-svg cl-sign" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" focusable="false" aria-hidden="true"><line class="cl-sign-axis" x1="0" y1="${base+1.5}" x2="${width}" y2="${base+1.5}"/>${pathsSVG(dotPaths(days,x,y),{dot,ring:1.6})}</svg>`;
}

// Нерухома шкала: SVG розтягнутий по ширині (preserveAspectRatio="none", товщина ліній не масштабується, тож крапки лишаються круглими),
// а по висоті в пікселях. Стовпчик i стоїть рівно там, де центр повзунка на кроці i: SVG відступає на пів повзунка з обох боків,
// а його ширина по x — від 0 до n − 1, тож день i лягає на i/(n − 1) ширини між центрами крайніх кроків.
export function stripHTML(days){
  const {height,base,step,dot}=STRIP,n=days.length;
  const tallest=Math.max(...days.map(day=>day.items.length));
  if(base-dot-(tallest-1)*step<0)throw new Error(`A day with ${tallest} records does not fit the timeline; make STRIP.step smaller`);
  const x=i=>i,y=k=>base-dot/2-k*step;
  const months=[];
  days.forEach((day,i)=>{const month=day.date.slice(0,7);if(!months.some(m=>m.month===month))months.push({month,i});});
  const marks=months.map(({month,i})=>`<span class="cl-month" style="--i:${i}">${MONTHS_SHORT[Number(month.slice(5))-1]}</span>`).join('');
  return `<div class="cl-strip" data-cl-strip style="--n:${n};--sel:${n-1};--h:${height}px">`
    +`<svg class="cl-dots" viewBox="${n>1?0:-1} 0 ${n>1?n-1:2} ${height}" preserveAspectRatio="none" focusable="false" aria-hidden="true">${pathsSVG(dotPaths(days,x,y),{dot,ring:3.2})}</svg>`
    +`<span class="cl-axis" aria-hidden="true"></span><span class="cl-months" aria-hidden="true">${marks}</span><span class="cl-cursor" aria-hidden="true"></span></div>`;
}

export const keyHTML=(tag,science)=>`<i class="cl-key cl-key--${tag}${science==='new'?' cl-key--src':''}" aria-hidden="true"></i>`;
export function dayHeadHTML(day){
  const rest=day.items.length-Math.min(VISIBLE_ITEMS,day.items.length);
  return `<time datetime="${esc(day.date)}">${dayLabel(day.date)}</time> <span>· ${day.items.length} ${changesWord(day.items.length)}</span>`
    // Решта дня — текстом, а не другим посиланням на журнал: на журнал веде одне посилання картки («Один контроль на одну дію»).
    +(rest>0?`<span class="cl-more">ще ${rest} у журналі</span>`:'');
}
export function itemsHTML(day){
  // Зміни дня — у порядку журналу (найновіша перша); групування за видом лише в стовпчику крапок.
  return day.items.slice(0,VISIBLE_ITEMS).map(item=>`<li><a href="${esc(item.href||'./changes.html')}">${keyHTML(item.tag,item.science)}<span class="cl-t">${esc(item.title)}</span>${item.science==='new'?'<small>джерела</small>':''}</a></li>`).join('');
}

// Уся картка «Журнал» блоку «Нове на сайті» (третя картка; home-fresh.mjs).
export function journalCardHTML(changes,tags){
  const days=journalDays(changes,tags),latest=days.at(-1),total=days.reduce((sum,day)=>sum+day.items.length,0);
  const present=TAG_ORDER.filter(tag=>days.some(day=>day.items.some(item=>item.tag===tag)));
  const legend=present.map(tag=>`<span>${keyHTML(tag)}${esc(tags[tag])}</span>`).join('')
    +(days.some(day=>day.items.some(item=>item.science==='new'))?`<span>${keyHTML('new','new')}з джерелами</span>`:'');
  return `<article class="home-fresh-card home-fresh-card--journal" aria-labelledby="home-fresh-journal-title">`
    +`<span class="home-fresh-tag">Журнал · ${total} ${changesWord(total)}, ${days.length} ${daysWord(days.length)} оновлень</span>`
    +`<strong id="home-fresh-journal-title">Що нового й що перевірено</strong>`
    +stripHTML(days)
    +`<p class="cl-day" data-cl-day>${dayHeadHTML(latest)}</p>`
    +`<ul class="cl-items" data-cl-items aria-label="Зміни цього дня">${itemsHTML(latest)}</ul>`
    +`<p class="cl-legend">${legend}</p>`
    +`<a class="cl-open" href="./changes.html"><span class="home-fresh-go">Відкрити журнал змін</span><span aria-hidden="true">&nbsp;→</span></a>`
    +`</article>`;
}

// ——— У браузері ———
const noop=()=>{};
export function mountChangesTimeline(doc=globalThis.document,load=()=>import(DATA_URL)){
  const view=doc?.defaultView,strip=doc?.querySelector?.('[data-cl-strip]');
  if(!view||!strip||strip.querySelector('.cl-range'))return noop;
  const card=strip.closest('.home-fresh-card--journal'),head=card.querySelector('[data-cl-day]'),list=card.querySelector('[data-cl-items]');
  const n=Number(strip.style.getPropertyValue('--n'))||1;
  const range=doc.createElement('input');
  Object.assign(range,{type:'range',min:'0',max:String(n-1),step:'1',value:String(n-1),className:'cl-range'});
  range.setAttribute('aria-label','День журналу змін');
  strip.append(range);
  strip.classList.add('cl-live');
  let days=null,loading=null;
  // Найновіший день читається так само, як після вибору: «4 грудня: 3 зміни».
  range.setAttribute('aria-valuetext',`${head.querySelector('time').textContent}: ${head.querySelector('span').textContent.replace(/^·\s*/,'')}`);
  function ensure(){
    if(days||loading)return loading;
    loading=load().then(module=>{days=journalDays(module.CHANGES,module.TAGS);if(days.length!==n)days=null;return days;},()=>null);
    return loading;
  }
  function show(index){
    strip.style.setProperty('--sel',index);
    if(!days)return;
    const day=days[index];
    head.innerHTML=dayHeadHTML(day);
    list.innerHTML=itemsHTML(day);
    range.setAttribute('aria-valuetext',`${dayLabel(day.date)}: ${day.items.length} ${changesWord(day.items.length)}`);
  }
  const onInput=()=>{const index=Number(range.value);strip.style.setProperty('--sel',index);ensure().then(()=>show(Number(range.value)));};
  range.addEventListener('input',onInput);
  // Дані потрібні лише відкритому рядку: вантажимо, коли його відкрили (або одразу, якщо вже відкритий).
  const fold=card.closest('details');
  const onToggle=()=>{if(!fold||fold.open)ensure();};
  fold?.addEventListener('toggle',onToggle);
  onToggle();
  // Поява шкали: лише коли рух дозволено, один раз, коли шкала вперше на екрані.
  let observer=null;
  if(!view.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&view.IntersectionObserver){
    strip.classList.add('cl-armed');
    observer=new view.IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){strip.classList.add('cl-enter');observer.disconnect();}},{threshold:.35});
    observer.observe(strip);
  }
  return ()=>{observer?.disconnect();fold?.removeEventListener('toggle',onToggle);range.removeEventListener('input',onInput);range.remove();strip.classList.remove('cl-live','cl-armed','cl-enter');};
}

if(typeof document!=='undefined'&&document.defaultView&&document.body?.dataset.platformArea==='home'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>mountChangesTimeline(document),{once:true});
  else mountChangesTimeline(document);
}
