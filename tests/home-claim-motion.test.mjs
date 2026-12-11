// «Твердження збирається під час прокрутки» (рішення власника 2026-12-04; src/platform/home-claim-motion.mjs).
// Тест стежить, щоб рух нічого не додавав до картки й не міг лишити її недобудованою:
//   кінцевий стан збігається з карткою без руху (ті самі числа з тими самими знаками після коми, шкала до рівня з даних);
//   кожне правило руху в стилях діє лише під класом hc-live і лише на екрані, а без значення прогресу дає кінцевий стан;
//   модуль підключено лише на головній, один раз, і сторінки розборів його не вантажать.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {beatProgress,ease,parseEstimate,formatEstimate,BEAT_START,BEAT_SPAN,clamp01} from '../src/platform/home-claim-motion.mjs';
import {HOME_ONLY_SCRIPTS} from '../src/platform/article-pages.mjs';
import {unstampHome} from '../scripts/combined-source.mjs';

// Прогрес кроку: 0, поки верх кроку нижче 92% вікна; 1, коли він на 60% і вище; між ними лише зростає.
const vh=844;
assert.equal(beatProgress(vh*BEAT_START,vh),0,'a beat starts when its top reaches 92% of the window');
assert.equal(beatProgress(vh*(BEAT_START-BEAT_SPAN),vh),1,'a beat is complete when its top reaches 60% of the window');
assert.equal(beatProgress(vh*2,vh),0);assert.equal(beatProgress(-500,vh),1);
for(let top=vh;top>0;top-=7)assert(beatProgress(top-7,vh)>=beatProgress(top,vh),'the progress never goes back while scrolling down');
assert(BEAT_START-BEAT_SPAN>=0.5,'every beat is complete before it reaches the middle of the window');
assert.equal(ease(0),0);assert.equal(ease(1),1);assert.equal(ease(.5),.5);
for(let p=0;p<1;p+=.05)assert(ease(clamp01(p+.05))>=ease(p),'the easing never goes back');

// Кінцевий стан чисел = текст картки, для кожного числа на головній.
const home=unstampHome(fs.readFileSync('dist/index.html','utf8'));
const card=(home.match(/<!-- EUA_HOME_CLAIM_START -->([\s\S]*?)<!-- EUA_HOME_CLAIM_END -->/)||[])[1];
assert(card,'the home carries the claim card');
const values=[...card.matchAll(/class="home-claim-effect-value">([^<]+)</g)].map(m=>m[1]);
assert(values.length>=1,'the card shows its effect numbers');
for(const text of values){
  const estimate=parseEstimate(text);
  assert(estimate&&estimate.digits>=1,`«${text}» is read as a number`);
  assert.equal(formatEstimate(estimate.value*ease(1),estimate.digits),text,`at the end the counter shows exactly «${text}»`);
  assert.equal(formatEstimate(0,estimate.digits),'g = '+'0,'+'0'.repeat(estimate.digits),'before the card the counter starts at zero');
}
// Шкала заповнюється до рівня з даних: скрипт рахує досягнуті кроки з тих самих класів, що пише збірка.
const reached=(card.match(/class="home-claim-step is-reached/g)||[]).length,current=card.match(/is-current" aria-current="true"><span>([^<]+)</)?.[1];
assert(reached>=1&&current,'the card marks the reached levels and the current one');
assert.equal(card.split('class="home-claim-step').length-1>=reached,true);

// Стилі руху: лише під hc-live, лише на екрані; без прогресу (--p/--e не задано) — кінцевий стан.
const css=fs.readFileSync('dist/home-claim.css','utf8');
const motion=css.slice(css.indexOf('«Твердження збирається під час прокрутки»'));
assert(motion.length>200,'the motion rules are in dist/home-claim.css');
const screen=/@media screen\{([\s\S]*)\}\s*$/.exec(motion);
assert(screen,'the motion rules live inside @media screen (print shows the static card)');
for(const rule of screen[1].split('}').map(r=>r.trim()).filter(r=>r.includes('{'))){
  const selector=rule.slice(0,rule.indexOf('{'));
  if(/\.hc-(?:num|real)\b/.test(selector))continue; // ці елементи існують лише поки рух увімкнено
  assert(selector.includes('.home-claim.hc-live'),`a motion rule applies only while the motion is on: ${selector.trim()}`);
}
for(const use of screen[1].match(/var\(--[pe]\b[^)]*\)/g)||[])assert.equal(use.replace(/\s/g,''),use.includes('--p')?'var(--p,1)':'var(--e,1)',`without a progress value the rule shows the end state: ${use}`);

// Підключення: один раз на головній, з версією; модуль у dist — копія джерела; розбори його не вантажать.
assert.equal((home.match(/<script type="module" src="\.\/home-claim-motion\.js\?v=\d+"><\/script>/g)||[]).length,1,'the home loads the motion module once');
// 2026-12-11: v=3 після додавання риски інтервалу; рух риски теж лише під hc-live (перевіряє цикл вище).
assert(home.includes('home-claim.css?v=3'),'the claim styles have a new cache version');
assert.equal(fs.readFileSync('dist/home-claim-motion.js','utf8'),fs.readFileSync('src/platform/home-claim-motion.mjs','utf8'),'dist/home-claim-motion.js is the copy of the source (run node scripts/build-site.mjs)');
assert(HOME_ONLY_SCRIPTS.includes('home-claim-motion.js'),'review pages do not load it');
assert(!fs.readFileSync('dist/creatine.html','utf8').includes('home-claim-motion.js'),'the creatine review page does not load it');
// Справжні значення лишаються для читачів екрана: видимий лічильник має aria-hidden.
const source=fs.readFileSync('src/platform/home-claim-motion.mjs','utf8');
assert(/className='hc-num';shown\.setAttribute\('aria-hidden','true'\)/.test(source)&&source.includes("real.className='hc-real';real.textContent=value.textContent"),'the counting copy is hidden from screen readers and the real value stays');
assert(source.includes("'(prefers-reduced-motion: reduce)'"),'reduced motion keeps the static card');
console.log(`Home claim motion: ${values.length} counters end on the card numbers; ${reached} reached levels.`);
