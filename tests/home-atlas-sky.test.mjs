// «Сузір'я тіла» в картці Атласу на головній (рішення власника 2026-12-04; src/platform/home-atlas-sky.mjs).
// Тест стежить, щоб сузір'я не розійшлося з Атласом і лишалося зручним:
//   зони, короткі назви й стани — ті самі, що в zoneMeta (dist/atlas.js) і на кнопках зон (dist/atlas.html);
//   кожна зірка веде у свою зону, Атлас уміє її відкрити за адресою (?zone=), підпис — HTML, а не текст у малюнку;
//   цілі дотику 44 × 44 не налазять одна на одну на найменшій фігурі (телефон) і на найбільшій (комп'ютер);
//   розбіжність даних чи нова зона без місця на фігурі зупиняє збірку, а не тихо малює неправду.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ZONE_POINTS,STATE_KEYS,SKY_W,SKY_H,readZoneMeta,readZoneButtons,atlasZonesFrom,withAtlasZones,skyHTML,starfieldSVG,skyProgress,OUTLINE_LEFT} from '../src/platform/home-atlas-sky.mjs';
import {HOME_ONLY_SCRIPTS} from '../src/platform/article-pages.mjs';
import {unstampHome} from '../scripts/combined-source.mjs';

const atlasSource=fs.readFileSync('dist/atlas.js','utf8'),atlasHTML=fs.readFileSync('dist/atlas.html','utf8');
const zones=atlasZonesFrom(atlasSource,atlasHTML);
const meta=readZoneMeta(atlasSource),buttons=readZoneButtons(atlasHTML);

// Дані з Атласу, нічого вручну.
assert.deepEqual(zones.map(z=>z.id),meta.map(z=>z.id),'one star per zone of the Atlas (zoneMeta)');
for(const zone of zones){
  assert.equal(zone.stateKey,meta.find(z=>z.id===zone.id).stateKey,`«${zone.id}»: the state comes from zoneMeta`);
  assert.equal(zone.name,buttons.get(zone.id).name,`«${zone.id}»: the short name is the one on the Atlas figure`);
}
const generated=fs.readFileSync('dist/home-atlas-sky.js','utf8');
assert.equal(generated,withAtlasZones(fs.readFileSync('src/platform/home-atlas-sky.mjs','utf8'),zones),'dist/home-atlas-sky.js carries the current Atlas zones (run node scripts/build-site.mjs)');
assert(zones.some(z=>z.stateKey==='full'),'at least one zone is a full module (the shoulder at the time of writing)');

// Збірка зупиняється на розбіжностях, а не малює неправду.
const fakeMeta=extra=>`const zoneMeta={\n brain:{title:'Мозок',summary:'x',state:'Бета',stateKey:'beta'},${extra}\n};`;
const fakeButtons=extra=>`<button class="atlas-zone atlas-zone--brain" type="button" data-zone="brain" data-state="beta" aria-pressed="false" aria-label="Мозок">${extra}`;
assert.deepEqual(atlasZonesFrom(fakeMeta(''),fakeButtons('')),[{id:'brain',name:'Мозок',stateKey:'beta'}]);
assert.throws(()=>atlasZonesFrom(fakeMeta(''),fakeButtons('').replace('data-state="beta"','data-state="full"')),/zoneMeta says/,'a state mismatch between zoneMeta and the button stops the build');
assert.throws(()=>atlasZonesFrom(fakeMeta("\n liver:{title:'Печінка',summary:'x',state:'Бета',stateKey:'beta'},"),fakeButtons('<button class="atlas-zone" data-zone="liver" data-state="beta" aria-label="Печінка">')),/needs a place on the home constellation/,'a new zone without a place on the figure stops the build');
assert.throws(()=>atlasZonesFrom(fakeMeta(''),''),/has no button/,'a zone without its Atlas button stops the build');
assert.throws(()=>atlasZonesFrom(fakeMeta('').replace("stateKey:'beta'","stateKey:'planned'"),fakeButtons('').replace('data-state="beta"','data-state="planned"')),/cannot show yet/,'an unknown state stops the build');

// Атлас відкриває зону за адресою, на яку веде зірка.
assert(/params\.get\('zone'\)/.test(atlasSource)&&/const hasZone=/.test(atlasSource),'the Atlas reads ?zone= and checks it against its zones');
const html=skyHTML(zones);
const stars=[...html.matchAll(/<a class="atlas-zone-star atlas-zone-star--([lr])" href="([^"]+)" data-zone="([a-z]+)" data-state="([a-z]+)" data-y="(\d+)" style="--x:([\d.]+)%;--y:([\d.]+)%" aria-label="([^"]+)"><span aria-hidden="true">([^<]+)<\/span><\/a>/g)];
assert.equal(stars.length,zones.length,'every zone is drawn as a star link');
for(const [,side,href,id,state,,,,label,shown] of stars){
  const zone=zones.find(z=>z.id===id);
  assert.equal(href,`./atlas.html?zone=${id}`,`«${id}» links to its zone`);
  assert.equal(state,zone.stateKey);assert.equal(shown,zone.name);
  assert.equal(label,`${zone.name}: ${STATE_KEYS[zone.stateKey]}`,`«${id}» names its zone and state for screen readers`);
  assert.equal(side,ZONE_POINTS[id].side);
}
assert.deepEqual(stars.map(m=>Number(m[5])),[...stars.map(m=>Number(m[5]))].sort((a,b)=>a-b),'stars follow the figure from top to bottom (the same order as the Atlas zone buttons)');
assert(!/<text\b/.test(html),'no text inside the drawing: labels are HTML');
const legend=html.match(/<p class="atlas-sky-legend">([\s\S]*?)<\/p>/)[1];
for(const [key,text] of Object.entries(STATE_KEYS))assert.equal(legend.includes(text),zones.some(z=>z.stateKey===key),`the legend shows «${text}» only when a zone has that state`);

// Місце зірок: усередині фігури, і цілі 44 × 44 не налазять одна на одну ні на телефоні, ні на комп'ютері.
const css=fs.readFileSync('dist/home-atlas-sky.css','utf8');
const heights=[...css.matchAll(/\.atlas-sky\{[^}]*?\bheight:(\d+)px/g)].map(m=>Number(m[1]));
assert(heights.length>=2,'the figure has a desktop and a phone height');
for(const [id,p] of Object.entries(ZONE_POINTS))assert(p.x>0&&p.x<SKY_W&&p.y>0&&p.y<SKY_H&&/^[lr]$/.test(p.side),`«${id}» sits inside the figure`);
for(const height of heights){
  const scale=height/SKY_H,ids=Object.keys(ZONE_POINTS);
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
    const a=ZONE_POINTS[ids[i]],b=ZONE_POINTS[ids[j]];
    assert(Math.abs(a.x-b.x)*scale>=44||Math.abs(a.y-b.y)*scale>=44,`at ${height} px the «${ids[i]}» and «${ids[j]}» touch targets do not overlap`);
  }
}
assert(/\.atlas-zone-star\{[^}]*width:44px;height:44px/.test(css),'every star is a 44 × 44 target');
assert(/\.atlas-zone-star span\{[^}]*font:500 12\.5px/.test(css),'labels are at least 12 px');
assert(/@media \(prefers-reduced-motion:no-preference\)\{[^@]*sky-twinkle\{animation/.test(css),'stars twinkle only when motion is allowed');
assert(/@media print\{[^}]*\.atlas-sky[^}]*display:none/.test(css),'the decoration is not printed');

// Небо однакове щоразу (стабільні скриншоти), контур замкнений і симетричний.
assert.equal(starfieldSVG(),starfieldSVG(),'the starfield is deterministic');
assert.equal((starfieldSVG().match(/<circle/g)||[]).length,140);
assert.deepEqual(OUTLINE_LEFT[0],[93,51]);assert.deepEqual(OUTLINE_LEFT.at(-1),[100,236],'the outline half ends on the centre line');
assert.equal(skyProgress(844*0.98,844),0);assert.equal(skyProgress(844*0.36,844),1);

// Підключення: на головній один раз; розбори модуль не вантажать.
const home=unstampHome(fs.readFileSync('dist/index.html','utf8'));
assert.equal((home.match(/<script type="module" src="\.\/home-atlas-sky\.js\?v=\d+"><\/script>/g)||[]).length,1,'the home loads the constellation module once');
assert.equal((home.match(/<link rel="stylesheet" href="\.\/home-atlas-sky\.css\?v=\d+">/g)||[]).length,1,'the home loads its styles once');
assert(HOME_ONLY_SCRIPTS.includes('home-atlas-sky.js'),'review pages do not load it');
assert(!fs.readFileSync('dist/creatine.html','utf8').includes('home-atlas-sky.js'),'the creatine review page does not load it');
// Картку ставить оболонка; модуль її лише доповнює й не ламає, якщо оболонки немає.
assert(fs.readFileSync('src/platform/shell.mjs','utf8').includes('class="eua-atlas-teaser"'),'the Atlas card comes from the shell');
console.log(`Home atlas sky: ${zones.length} zones from the Atlas (${zones.map(z=>`${z.name} ${z.stateKey}`).join(', ')}).`);
