import './site-header.js?v=22';
import {toolsHTML,mountQuickTools} from './platform-tools.js?v=111';
import {mountNextSteps,mountSavedHome} from './platform-next-steps.js?v=6';
import {mountTerms} from './platform-terms.js?v=5';
import {catalog,learningHref,learningLocation} from './platform-catalog.js?v=103';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const learningListeners=new WeakMap();
const atlasLink=current=>`<a class="eua-atlas-link" href="./atlas.html"${current==='atlas'?' aria-current="page"':''}>Атлас</a>`;
const exercisesLink=current=>`<a class="eua-exercises-link" href="./exercises.html"${current==='practice'?' aria-current="page"':''}>Вправи</a>`;
const atlasTeaserHTML=()=>`<aside class="eua-atlas-teaser" aria-labelledby="eua-atlas-teaser-title"><div><span>АТЛАС EVIDENCE</span><h2 id="eua-atlas-teaser-title">Досліджуйте людське тіло</h2><p>Анатомія, яку можна звірити з джерелами.</p></div><a href="./atlas.html">Відкрити Атлас →</a></aside>`;

// «Продовжити з місця»: останній відкритий матеріал лишається тільки в цьому браузері (localStorage), нічого не надсилається.
export const CONTINUE_KEY='eua-continue-v1';
const CONTINUE_PATH=/^[a-z0-9-]+\.html(\?[A-Za-z0-9=&_%.-]{0,120})?$/;
const CONTINUE_SKIP=new Set(['index.html','directions.html','supplements.html']);
export function continueEntry(pathname,search,title,now){
  const file=String(pathname||'').split('/').pop()||'';const href=file+(search||'');
  if(!CONTINUE_PATH.test(href)||CONTINUE_SKIP.has(file))return null;
  const name=String(title||'').replace(/^\s*Evidence UA\s*[—–-]\s*/i,'').replace(/\s*[—–-]\s*Evidence UA\s*$/i,'').trim().slice(0,70);
  return name?{href,title:name,at:now}:null;
}
export function continueFromStorage(raw,now){
  try{const v=JSON.parse(raw);if(!v||typeof v.href!=='string'||typeof v.title!=='string'||!CONTINUE_PATH.test(v.href)||CONTINUE_SKIP.has(v.href.split('?')[0]))return null;
    if(!(now-Number(v.at)<90*864e5))return null;return {href:v.href,title:v.title.slice(0,70)};}catch{return null;}
}
const continueHTML=entry=>`<a class="eua-continue" href="./${esc(entry.href)}"><span>Продовжити з місця</span><strong>${esc(entry.title)}</strong><b aria-hidden="true">→</b></a>`;
function rememberVisit(root,selected){
  const view=root.defaultView;if(!view||selected==='home')return;
  try{const location=view.location,entry=root.body?.dataset.article?null:continueEntry(location.pathname,location.search,root.title,Date.now());if(entry)view.localStorage.setItem(CONTINUE_KEY,JSON.stringify(entry));}catch{}
}
function mountContinue(root,start){
  if(!start||start.querySelector('.eua-continue'))return;
  let entry=null;try{entry=continueFromStorage(root.defaultView?.localStorage?.getItem(CONTINUE_KEY),Date.now());}catch{}
  if(!entry)return;
  const box=root.createElement('div');box.innerHTML=continueHTML(entry);
  const choices=start.querySelector('.start-choices'),node=box.firstElementChild;
  if(node&&choices)choices.before(node);
}
// Рішення власника 2026-11-14 («так»): «Атлас» і «Вправи» вже є в меню шапки, тож рядок під шапкою їх не дублює. Функції лишено для сторінок, що можуть показати посилання окремо.
export function navigationHTML(current){return `<a class="eua-catalog-link" href="./directions.html">Напрями Evidence UA →</a><details><summary>Перейти до іншого напряму</summary><div class="eua-area-links">${catalog.areas.filter(a=>a.available).map(a=>`<a href="${esc(a.href)}"${current===a.id?' aria-current="page"':''}>${esc(a.title)}</a>`).join('')}</div></details>`;}
export function learningNavigationHTML(location){const {path,index}=location;return `<p><strong>${esc(path.title)}</strong><span>Крок ${index+1} із ${path.steps.length}</span></p><div>${index>0?`<a href="${esc(learningHref(path.id,index-1))}">← Попередній матеріал</a>`:''}${index<path.steps.length-1?`<a href="${esc(learningHref(path.id,index+1))}">Наступний матеріал →</a>`:'<a href="./directions.html#learning-paths">До маршрутів →</a>'}<a href="./index.html#home-learning-paths">Обрати інший маршрут</a></div>`;}
export function articleBarHTML(){return '<a class="eua-article-back" href="./supplements.html">← Усі добавки</a><div class="eua-tools"><button type="button" data-eua-tool="share">Скопіювати посилання</button><a href="./index.html#home-feedback">Поділитися враженням</a></div><p class="eua-tool-status" role="status" aria-live="polite"></p>';}
export function mountPlatformNavigation(root=document){
  if(root.defaultView&&root.defaultView.self!==root.defaultView.top)return;
  const head=root.head??root.document?.head;
  if(head&&typeof head.append==='function'&&!root.querySelector('link[data-platform-style]')){const css=root.createElement('link');css.rel='stylesheet';css.href='./platform.css?v=87';css.dataset.platformStyle='';head.append(css);}
  const selected=root.body.dataset.platformArea||null;
  // Keep the existing home hero height: compact header entries only.
  if(selected==='home'){
    const homeNav=root.querySelector('.page > header nav');
    if(homeNav&&!homeNav.querySelector('a[href="./directions.html"]')){const link=root.createElement('a');link.href='./directions.html';link.className='eua-home-catalog-entry';link.textContent='Напрями';link.setAttribute('aria-label','Усі матеріали Evidence UA');homeNav.append(link);}
    if(homeNav&&!homeNav.querySelector('.eua-home-atlas-entry')){const link=root.createElement('a');link.href='./atlas.html';link.className='eua-home-atlas-entry';link.textContent='Атлас';link.setAttribute('aria-label','Інтерактивний Атлас Evidence');homeNav.append(link);}
    if(homeNav&&!homeNav.querySelector('.eua-home-exercises-entry')){const link=root.createElement('a');link.href='./exercises.html';link.className='eua-home-exercises-entry';link.textContent='Вправи';link.setAttribute('aria-label','Бібліотека вправ Evidence UA');homeNav.append(link);}
  }
  // The supplements catalogue has its own primary header; omit the retired tools block there.
  const supplementCatalogue=selected==='supplements'&&root.querySelector('.sp-page');
  const headers=[...root.querySelectorAll('header')].filter(h=>selected!=='home'&&!supplementCatalogue&&!h.closest('dialog'));
  const targets=[...headers.map(header=>({element:header,current:selected})),...catalog.getArea('supplements').units.filter(u=>u.id!=='atp-pcr').map(u=>({element:root.getElementById(u.id==='creatine'?'creatine':'supplement-'+u.id),current:'supplements',prepend:true})).filter(t=>t.element)];
  // Dossier articles on the home page sit under the shared site header (kept visible by the home router),
  // so they get one slim bar back to the catalogue instead of the retired tools block (owner decision 2026-10-21).
  for(const target of targets.filter(t=>t.prepend)){if(target.element.querySelector(':scope > .eua-article-bar'))continue;
    const bar=root.createElement('nav');bar.className='eua-article-bar';bar.setAttribute('aria-label','Розділ «Добавки»');bar.innerHTML=articleBarHTML();target.element.prepend(bar);}
  for(const target of targets.filter(t=>!t.prepend)){if(target.prepend&&target.element.querySelector(':scope > .eua-platform-nav'))continue;if(!target.prepend&&target.element.nextElementSibling?.classList.contains('eua-platform-nav'))continue;
    const nav=root.createElement('nav');nav.className='eua-platform-nav';nav.setAttribute('aria-label','Напрями платформи');const contents=navigationHTML(target.current)+toolsHTML(target.current);nav.innerHTML=target.current==='nutrition'&&root.body.dataset.nutritionTools==='menu'?'<details class="eua-nutrition-menu" data-nutrition-menu><summary>Інструменти</summary><div class="eua-nutrition-menu-content">'+contents+'</div></details>':(['movement','sleep','practice','atlas'].includes(target.current)||(root.body.dataset.pine!==undefined&&root.body.dataset.studyUi===undefined&&root.body.dataset.pineTools===undefined))?'<details class="eua-module-menu"><summary>Навігація й інструменти</summary><div class="eua-module-menu-content">'+contents+'</div></details>':contents;
    if(target.prepend)target.element.prepend(nav);else target.element.after(nav);
  }
  if(selected==='home'){
    const start=root.getElementById('start-here');
    if(start&&!start.querySelector('.eua-home-tools')){const tools=root.createElement('div');tools.className='eua-home-tools';tools.innerHTML=toolsHTML('home');(root.querySelector('.home-about-body')||start).append(tools);}
    mountContinue(root,start);
    mountSavedHome(root,start);
    if(start&&!start.querySelector('.eua-atlas-teaser')){const teaser=root.createElement('div');teaser.innerHTML=atlasTeaserHTML();const atlas=teaser.firstElementChild;if(atlas)start.append(atlas);}
  }
  rememberVisit(root,selected);
  mountNextSteps(root);
  mountTerms(root);
  mountQuickTools(root);
  const renderLearning=()=>{
    root.querySelector('.eua-learning-nav')?.remove();
    const href=root.defaultView?.location?.href;
    if(href&&new URL(href).hash==='#home-learning-paths'){const routes=root.getElementById('home-learning-paths');if(routes)routes.open=true;}
    const position=learningLocation(href);
    root.querySelectorAll('[data-shoulder-route-entry]').forEach(link=>{link.hidden=position?.path.id==='shoulder';});
    if(!position)return;
    const anchor=new URL(position.step.href,href).hash.slice(1),target=anchor?root.getElementById(anchor):root.querySelector('main');if(!target)return;
    const nav=root.createElement('nav');nav.className='eua-learning-nav';nav.setAttribute('aria-label','Поточний маршрут навчання');nav.innerHTML=learningNavigationHTML(position);
    if(position.path.id==='knee'){
      const note=root.createElement('small');note.textContent='Навчальна схема і загальна рухова практика. Це не демонстрація присідання та не персональна рекомендація.';nav.append(note);
    }
    if(position.path.id==='shoulder'){
      const note=root.createElement('small');note.textContent='Приклади практики, не персональне призначення. Джерела наприкінці пояснюють модель руху; наукові твердження про вправи ще не оцінено.';nav.append(note);
    }
    // The Atlas detail is itself a grid item; a sibling nav would displace it to another row.
    if(anchor && target.id!=='atlas-detail')target.before(nav);else target.prepend(nav);
  };
  const previous=learningListeners.get(root);
  if(previous)root.removeEventListener?.('atlas:state',previous);
  if(previous)for(const event of ['hashchange','popstate','eua:locationchange'])root.defaultView?.removeEventListener?.(event,previous);
  renderLearning();for(const event of ['hashchange','popstate','eua:locationchange'])root.defaultView?.addEventListener(event,renderLearning);
  if(selected==='atlas')root.addEventListener?.('atlas:state',renderLearning);
  learningListeners.set(root,renderLearning);
}
if(typeof document!=='undefined')mountPlatformNavigation();
