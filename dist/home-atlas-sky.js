// «Сузір'я тіла» в картці Атласу на головній (рішення власника 2026-12-04, «Зливаєм»; docs/HOME_CLAIM_MOTION_AND_ATLAS_SKY.md).
// Картку «Атлас Evidence» ставить оболонка (src/platform/shell.mjs, atlasTeaserHTML); цей модуль лише доповнює її:
// зоряне небо на всю картку, контур тіла з тонкими анатомічними лініями і шість зірок-посилань, по одній на зону Атласу.
// Зони, їхні короткі назви й стани («повний модуль» / «бета») не пишуться тут руками: збірка (scripts/build-platform.mjs)
// бере їх із dist/atlas.js (zoneMeta, як і «Стан атласу») та з кнопок зон у dist/atlas.html і вставляє між позначками EUA_ATLAS_ZONES.
// Коли зона Атласу дозріє, зірка змінить вигляд сама; нова зона без місця на фігурі зупинить збірку (ZONE_POINTS нижче).
// Фігура схематична: це образ «тіло як карта», а не анатомічна схема й не твердження. Підписи — HTML на плашці, не текст у SVG;
// кожна зірка — посилання з ціллю 44 × 44. Без руху (prefers-reduced-motion) усе видно одразу й зорі не мерехтять.

export const SKY_W=200;
export const SKY_H=410;
// Де стоїть зірка кожної зони на фігурі (у координатах SKY_W × SKY_H) і з якого боку її підпис.
export const ZONE_POINTS={
  brain:{x:100,y:31,side:'r'},
  shoulder:{x:63,y:86,side:'l'},
  spine:{x:100,y:140,side:'r'},
  gut:{x:100,y:194,side:'r'},
  muscles:{x:82,y:262,side:'l'},
  knee:{x:114,y:316,side:'r'}
};
// Як показується стан зони. Новий стан у zoneMeta без рядка тут зупинить збірку: вигляд для нього обирає людина.
export const STATE_KEYS={full:'повний модуль',beta:'бета'};

// Підставляє збірка; у джерелі порожньо, щоб модуль лишався чистим і перевірюваним.
export const ATLAS_ZONES=/*EUA_ATLAS_ZONES_START*/[{"id":"brain","name":"Мозок","stateKey":"beta"},{"id":"shoulder","name":"Плече","stateKey":"full"},{"id":"spine","name":"Хребет","stateKey":"beta"},{"id":"muscles","name":"М’язи","stateKey":"beta"},{"id":"gut","name":"ШКТ","stateKey":"beta"},{"id":"knee","name":"Коліно","stateKey":"beta"}]/*EUA_ATLAS_ZONES_END*/;

// zoneMeta з dist/atlas.js: об'єкт із рядками, читаємо без виконання коду сторінки.
export function readZoneMeta(atlasSource){
  const block=/const zoneMeta=\{([\s\S]*?)\n\};/.exec(String(atlasSource));
  if(!block)throw new Error('dist/atlas.js must declare const zoneMeta={…};');
  const zones=[];
  for(const line of block[1].split('\n')){
    const id=/^\s*([a-z]+):\{/.exec(line)?.[1];
    if(!id)continue;
    const field=name=>new RegExp(`\\b${name}:'([^']*)'`).exec(line)?.[1];
    zones.push({id,title:field('title'),state:field('state'),stateKey:field('stateKey')});
  }
  if(!zones.length)throw new Error('zoneMeta in dist/atlas.js has no zones');
  return zones;
}
// Короткі назви й стани з кнопок зон на фігурі Атласу (dist/atlas.html).
export function readZoneButtons(atlasHTML){
  const buttons=new Map();
  for(const tag of String(atlasHTML).match(/<button\b[^>]*\bclass="atlas-zone\b[^"]*"[^>]*>/g)||[]){
    const attr=name=>new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
    buttons.set(attr('data-zone'),{name:attr('aria-label'),stateKey:attr('data-state')});
  }
  return buttons;
}
export function atlasZonesFrom(atlasSource,atlasHTML){
  const meta=readZoneMeta(atlasSource),buttons=readZoneButtons(atlasHTML);
  return meta.map(zone=>{
    const button=buttons.get(zone.id);
    if(!button?.name)throw new Error(`Atlas zone «${zone.id}» has no button with a short name in dist/atlas.html`);
    if(button.stateKey!==zone.stateKey)throw new Error(`Atlas zone «${zone.id}»: zoneMeta says «${zone.stateKey}», the button says «${button.stateKey}»`);
    if(!STATE_KEYS[zone.stateKey])throw new Error(`Atlas zone «${zone.id}» has a state «${zone.stateKey}» the home constellation cannot show yet (add it to STATE_KEYS and the legend)`);
    if(!ZONE_POINTS[zone.id])throw new Error(`Atlas zone «${zone.id}» needs a place on the home constellation (ZONE_POINTS in src/platform/home-atlas-sky.mjs)`);
    return {id:zone.id,name:button.name,stateKey:zone.stateKey};
  });
}
export function withAtlasZones(moduleSource,zones){
  const pattern=/\/\*EUA_ATLAS_ZONES_START\*\/[\s\S]*?\/\*EUA_ATLAS_ZONES_END\*\//;
  if(!pattern.test(moduleSource))throw new Error('The EUA_ATLAS_ZONES markers are missing');
  return moduleSource.replace(pattern,()=>'/*EUA_ATLAS_ZONES_START*/'+JSON.stringify(zones)+'/*EUA_ATLAS_ZONES_END*/');
}

// Ліва половина контуру: від шиї вниз — рука, бік, нога — до промежини; права половина дзеркальна.
export const OUTLINE_LEFT=[[93,51],[92,62],[82,68],[70,73],[60,79],[55,91],[52,107],[49,127],[46,147],[42,167],[38,189],[36,203],[33,213],[31,225],[34,235],[39,231],[42,219],[44,207],[48,185],[52,163],[55,150],[59,132],[63,116],[67,104],[69,124],[71,147],[74,169],[72,189],[69,207],[69,229],[71,257],[74,285],[77,309],[76,329],[75,351],[79,373],[81,387],[76,397],[80,403],[92,402],[93,393],[91,383],[92,359],[93,335],[94,313],[95,289],[97,261],[100,236]];
// Тонкі лінії: ключиці, дельти, грудні, біцепси, ребра, паховий «V», квадрицепси, гомілки; пара для кожної половини.
const DETAILS=[
  ['M81 71 Q92 76 100 74',70],['M62 81 Q67 93 64 105',80],['M78 95 Q88 109 100 102',95],['M56 113 Q60 129 57 145',112],
  ['M81 119 Q92 131 100 130',118],['M83 132 Q93 142 100 143',131],['M75 195 Q88 213 100 229',195],['M79 238 Q87 268 90 299',238],
  ['M74 252 Q78 280 83 305',252],['M90 299 Q95 290 94 279',279],['M84 331 Q86 356 86 380',331],['M78 335 Q81 351 80 366',335]
];
const MIDLINE=[['M100 76 L100 196',76,'sky-dash'],['M93 151 L107 151',151],['M93 165 L107 165',165],['M94 179 L106 179',179]];
const JOINTS=[[100,56],[70,73],[130,73],[46,148],[154,148],[36,204],[164,204],[69,208],[131,208],[81,387],[119,387],[100,236]];

const n=value=>Number(value.toFixed(1));
export function smoothPath(points){
  let d=`M${points[0][0]} ${points[0][1]}`;
  for(let i=0;i<points.length-1;i++){
    const p0=points[i-1]||points[i],p1=points[i],p2=points[i+1],p3=points[i+2]||p2;
    d+=` C${n(p1[0]+(p2[0]-p0[0])/6)} ${n(p1[1]+(p2[1]-p0[1])/6)} ${n(p2[0]-(p3[0]-p1[0])/6)} ${n(p2[1]-(p3[1]-p1[1])/6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
export const mirrorPath=d=>d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(_,x,y)=>`${n(SKY_W-Number(x))} ${y}`);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Нерухома розмітка неба й фігури. Зірки йдуть у порядку фігури згори вниз (так само, як кнопки зон в Атласі).
export function skyHTML(zones){
  const right=OUTLINE_LEFT.map(([x,y])=>[SKY_W-x,y]);
  const details=DETAILS.flatMap(([d,y])=>[`<path d="${d}" data-y="${y}"/>`,`<path d="${mirrorPath(d)}" data-y="${y}"/>`])
    .concat(MIDLINE.map(([d,y,cls])=>`<path d="${d}" data-y="${y}"${cls?` class="${cls}"`:''}/>`))
    .concat([86,114].map(x=>`<ellipse cx="${x}" cy="316" rx="5" ry="6" data-y="310"/>`)).join('');
  const joints=JOINTS.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.7" data-y="${y}"/>`).join('');
  const stars=[...zones].sort((a,b)=>ZONE_POINTS[a.id].y-ZONE_POINTS[b.id].y).map(zone=>{
    const point=ZONE_POINTS[zone.id];
    return `<a class="atlas-zone-star atlas-zone-star--${point.side}" href="./atlas.html?zone=${esc(zone.id)}" data-zone="${esc(zone.id)}" data-state="${esc(zone.stateKey)}" data-y="${point.y}"`
      +` style="--x:${n(point.x/SKY_W*100)}%;--y:${n(point.y/SKY_H*100)}%" aria-label="${esc(zone.name)}: ${esc(STATE_KEYS[zone.stateKey])}"><span aria-hidden="true">${esc(zone.name)}</span></a>`;
  }).join('');
  const states=Object.keys(STATE_KEYS).filter(key=>zones.some(zone=>zone.stateKey===key));
  const legend=states.map(key=>`<span><i class="atlas-sky-key atlas-sky-key--${key}" aria-hidden="true"></i>${esc(STATE_KEYS[key])}</span>`).join('');
  return `<div class="atlas-sky" role="group" aria-label="Зони Атласу"><div class="atlas-sky-figure">`
    +`<svg viewBox="0 0 ${SKY_W} ${SKY_H}" aria-hidden="true" focusable="false"><defs>`
    +`<linearGradient id="atlas-sky-ink" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="405"><stop offset="0" stop-color="#8fe6ff"/><stop offset=".45" stop-color="#cfa2ff"/><stop offset="1" stop-color="#ff9fe0"/></linearGradient>`
    +`<filter id="atlas-sky-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
    +`<radialGradient id="atlas-sky-halo"><stop offset="0" stop-color="#b98cff" stop-opacity=".28"/><stop offset="1" stop-color="#b98cff" stop-opacity="0"/></radialGradient></defs>`
    +`<ellipse class="sky-aura" cx="100" cy="150" rx="95" ry="150" fill="url(#atlas-sky-halo)"/>`
    +`<circle class="sky-orbit" cx="100" cy="205" r="150"/><circle class="sky-orbit" cx="100" cy="205" r="196"/>`
    +`<g class="sky-outline" filter="url(#atlas-sky-glow)"><ellipse class="sky-draw" cx="100" cy="33" rx="15" ry="19" pathLength="1" data-y0="14" data-len="40"/>`
    +`<path class="sky-draw" d="${smoothPath(OUTLINE_LEFT)}" pathLength="1" data-y0="50" data-len="360"/><path class="sky-draw" d="${smoothPath(right)}" pathLength="1" data-y0="50" data-len="360"/></g>`
    +`<g class="sky-detail">${details}</g><g class="sky-joints">${joints}</g></svg>${stars}</div></div>`
    +`<p class="atlas-sky-legend">${legend}</p>`;
}

// Зоряне небо: той самий візерунок щоразу (детермінований генератор), щоб скриншоти й перевірки були стабільні.
export function starfieldSVG(count=140,seed=7){
  let state=seed;const rnd=()=>(state=state*16807%2147483647)/2147483647;
  let stars='';
  for(let i=0;i<count;i++){
    const r=rnd()<.08?1.6:rnd()<.3?1.1:.7,x=n(rnd()*1000),y=n(rnd()*1000),o=(.15+rnd()*.45).toFixed(2);
    const twinkle=i%9===0?` class="sky-twinkle" style="opacity:${o};animation-delay:${(rnd()*6).toFixed(2)}s;animation-duration:${(3.5+rnd()*4).toFixed(2)}s"`:` style="opacity:${o}"`;
    stars+=`<circle cx="${x}" cy="${y}" r="${r}"${twinkle}/>`;
  }
  return `<svg class="atlas-starfield" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">${stars}</svg>`;
}

// Прогрес малювання: 0, коли верх фігури на 98% висоти вікна, 1 — на 36%.
export const skyProgress=(top,viewport)=>Math.min(1,Math.max(0,(viewport*0.98-top)/(viewport*0.62)));
// «Фронт» малювання в координатах фігури: від трохи над головою до трохи під стопами.
export const skyFront=p=>p*(SKY_H+40)-20;

const noop=()=>{};
export function mountAtlasSky(doc=globalThis.document,zones=ATLAS_ZONES){
  const view=doc?.defaultView;
  if(!view||!zones.length)return noop;
  let destroy=noop,observer=null,timer=null;
  function enhance(teaser){
    if(teaser.classList.contains('has-sky'))return;
    const link=teaser.querySelector(':scope>a');
    if(!link)return;
    teaser.insertAdjacentHTML('afterbegin',starfieldSVG());
    link.insertAdjacentHTML('beforebegin',skyHTML(zones));
    teaser.classList.add('has-sky');
    const reduce=view.matchMedia?.('(prefers-reduced-motion: reduce)');
    if(reduce?.matches)return;
    const sky=teaser.querySelector('.atlas-sky'),figure=teaser.querySelector('.atlas-sky-figure');
    const draws=[...sky.querySelectorAll('.sky-draw')],fades=[...sky.querySelectorAll('.sky-detail [data-y],.sky-joints [data-y]')],stars=[...sky.querySelectorAll('.atlas-zone-star')];
    let frame=null;
    const clamp=value=>Math.min(1,Math.max(0,value));
    function update(){
      frame=null;
      const p=skyProgress(figure.getBoundingClientRect().top,view.innerHeight||900),front=skyFront(p);
      sky.style.setProperty('--p',p.toFixed(3));
      for(const line of draws)line.style.strokeDashoffset=String(1-clamp((front-Number(line.dataset.y0))/Number(line.dataset.len)));
      for(const item of fades)item.style.opacity=clamp((front-Number(item.dataset.y))/40).toFixed(3);
      for(const star of stars)star.style.setProperty('--o',clamp((front-Number(star.dataset.y))/30).toFixed(3));
    }
    const queue=()=>{if(frame===null)frame=view.requestAnimationFrame(update);};
    teaser.classList.add('sky-live');
    update();
    view.addEventListener('scroll',queue,{passive:true});
    view.addEventListener('resize',queue);
    function stop(){
      if(frame!==null)view.cancelAnimationFrame(frame);
      view.removeEventListener('scroll',queue);view.removeEventListener('resize',queue);
      reduce?.removeEventListener?.('change',onReduce);
      teaser.classList.remove('sky-live');
      for(const line of draws)line.style.strokeDashoffset='';
      for(const item of fades)item.style.opacity='';
      for(const star of stars)star.style.removeProperty('--o');
    }
    function onReduce(event){if(event.matches)stop();}
    reduce?.addEventListener?.('change',onReduce);
    destroy=stop;
  }
  const find=()=>{const teaser=doc.querySelector('.eua-atlas-teaser');if(teaser){enhance(teaser);return true;}return false;};
  // Картку вставляє оболонка після завантаження сторінки: чекаємо на неї, але не довше 15 секунд.
  if(!find()){
    observer=new view.MutationObserver(()=>{if(find()){observer.disconnect();observer=null;view.clearTimeout(timer);}});
    observer.observe(doc.body,{childList:true,subtree:true});
    timer=view.setTimeout(()=>{observer?.disconnect();observer=null;},15000);
  }
  return ()=>{observer?.disconnect();view.clearTimeout(timer);destroy();};
}

if(typeof document!=='undefined'&&document.defaultView&&document.body?.dataset.platformArea==='home'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>mountAtlasSky(document),{once:true});
  else mountAtlasSky(document);
}
