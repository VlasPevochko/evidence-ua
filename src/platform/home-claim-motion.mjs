// «Твердження збирається під час прокрутки» (рішення власника 2026-12-04, «Зливаєм»; docs/HOME_CLAIM_MOTION_AND_ATLAS_SKY.md).
// Картка «Одне твердження наживо» (src/platform/home-claim.mjs) проходить формулу сайту по кроках, коли до неї доходить прокрутка:
// твердження → рівень впевненості → кого стосується → наскільки великий ефект → межа висновку.
// Нічого нового не показується й не вигадується: шкала заповнюється рівно до рівня з розмітки (класи is-reached, які пише збірка з даних),
// точки їдуть до своїх --at, числа рахують до тих, що вже стоять у тексті. Кінцевий стан = картка без руху.
// Без JavaScript, зі зменшеним рухом і в друку картка така сама, як раніше: стан руху вмикає лише клас hc-live (правила в dist/home-claim.css).
// Читачі екрана весь час чують справжні значення: число, що рахує, має aria-hidden, а справжнє лишається в тексті (візуально сховане).

// Крок починає збиратися, коли його верх на 92% висоти вікна, і закінчує на 60%: так на телефоні й комп'ютері кожен крок
// стає повним ще до того, як підійде до середини екрана, і нічого не лишається недобудованим перед очима.
export const BEAT_START=0.92;
export const BEAT_SPAN=0.32;
export const clamp01=value=>Math.min(1,Math.max(0,value));
// Округлення до 0,0001 прибирає похибку дробів (інакше на межі виходить 0,9999… замість 1).
export const beatProgress=(top,viewport)=>clamp01(Math.round((viewport*BEAT_START-top)/(viewport*BEAT_SPAN)*1e4)/1e4);
// Плавний вхід і вихід, щоб рух не був механічним.
export const ease=p=>p<.5?2*p*p:1-(-2*p+2)**2/2;
// «g = 0,54» → 0.54 і кількість знаків після коми (2).
export function parseEstimate(text){
  const match=/(\d+)(?:,(\d+))?/.exec(String(text));
  if(!match)return null;
  return {value:Number(match[1]+'.'+(match[2]||'0')),digits:(match[2]||'').length};
}
export const formatEstimate=(value,digits)=>'g = '+value.toFixed(digits).replace('.',',');
// Скільки відрізків шкали заповнювати: стільки, скільки досягнуто за даними (is-reached).
export const reachedLevel=steps=>steps.filter(step=>step.classList.contains('is-reached')).length;

const noop=()=>{};
const mounted=new WeakMap();

export function mountClaimMotion(doc=globalThis.document){
  const view=doc?.defaultView,card=doc?.querySelector?.('.home-claim');
  if(!view||!card)return noop;
  if(mounted.has(card))return mounted.get(card);
  const reduce=view.matchMedia?.('(prefers-reduced-motion: reduce)');
  if(reduce?.matches)return noop;
  const title=card.querySelector('h2'),level=card.querySelector('.home-claim-level'),scope=card.querySelector('.home-claim-scope');
  const ruler=card.querySelector('.home-claim-ruler'),more=card.querySelector('.home-claim-more');
  if(!title||!level||!scope||!ruler||!more)return noop;

  const original=new Map();
  const keep=node=>{if(!original.has(node))original.set(node,node.innerHTML);};
  // Слова твердження: кожне окремо, щоб проявлялися в порядку читання.
  keep(title);
  const words=title.textContent.trim().split(/\s+/);
  title.textContent='';
  words.forEach((word,index)=>{
    if(index)title.append(doc.createTextNode(' '));
    const span=doc.createElement('span');span.className='hc-w';span.style.setProperty('--i',index);span.textContent=word;title.append(span);
  });
  title.style.setProperty('--n',words.length);
  const steps=[...card.querySelectorAll('.home-claim-step')];
  steps.forEach((step,index)=>step.style.setProperty('--i',index));
  level.style.setProperty('--L',reachedLevel(steps));
  [...scope.children].forEach((item,index)=>item.style.setProperty('--i',index));
  card.querySelectorAll('.home-claim-mark').forEach((mark,index)=>mark.style.setProperty('--i',index));
  const counters=[];
  for(const value of card.querySelectorAll('.home-claim-effect-value')){
    const estimate=parseEstimate(value.textContent);
    if(!estimate)continue;
    keep(value);
    const shown=doc.createElement('span'),real=doc.createElement('span');
    shown.className='hc-num';shown.setAttribute('aria-hidden','true');
    real.className='hc-real';real.textContent=value.textContent;
    value.textContent='';value.append(shown,real);
    counters.push({shown,...estimate});
  }

  const beats=[title,level,scope,ruler,more];
  let frame=null;
  function update(){
    frame=null;
    const viewport=view.innerHeight||900;
    for(const beat of beats){
      const p=beatProgress(beat.getBoundingClientRect().top,viewport),e=ease(p);
      beat.style.setProperty('--p',p.toFixed(4));
      beat.style.setProperty('--e',e.toFixed(4));
      if(beat===ruler)for(const counter of counters)counter.shown.textContent=formatEstimate(counter.value*e,counter.digits);
    }
  }
  const queue=()=>{if(frame===null)frame=view.requestAnimationFrame(update);};
  card.classList.add('hc-live');
  update();
  view.addEventListener('scroll',queue,{passive:true});
  view.addEventListener('resize',queue);

  function destroy(){
    if(frame!==null)view.cancelAnimationFrame(frame);
    view.removeEventListener('scroll',queue);view.removeEventListener('resize',queue);
    reduce?.removeEventListener?.('change',onReduce);
    card.classList.remove('hc-live');
    for(const [node,html]of original)node.innerHTML=html;
    for(const beat of beats){beat.style.removeProperty('--p');beat.style.removeProperty('--e');}
    mounted.delete(card);
  }
  // Людина ввімкнула «менше руху» вже на сторінці: картка одразу повертається до нерухомої.
  function onReduce(event){if(event.matches)destroy();}
  reduce?.addEventListener?.('change',onReduce);
  mounted.set(card,destroy);
  return destroy;
}

if(typeof document!=='undefined'&&document.defaultView){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>mountClaimMotion(document),{once:true});
  else mountClaimMotion(document);
}
