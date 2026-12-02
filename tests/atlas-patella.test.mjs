import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('dist/atlas.html'), atlas=read('dist/atlas.js');
test('only knee anatomy adds the patella template, with readable labels before enhancement',()=>{
 const template=html.match(/<template id="atlas-patella-template">([\s\S]*?)<\/template>/)?.[1]||'';
 assert.match(atlas,/kneeContent=\{[\s\S]*?anatomy:\(\)=>[^\n]*patellaMarkup\(\)/);
 assert.match(template,/id="patella-progress" type="range" min="0" max="100" value="0"/);
 assert.match(template,/data-patella-controls hidden/);
 for(const name of ['Надколінок','Стегнова кістка','Великогомілкова кістка'])assert.ok(template.includes(name));
 assert.match(template,/PMC3728417/);
 assert.match(html,/<noscript>[\s\S]*?Коліно: рух надколінка[\s\S]*?<\/noscript>/);
});
test('flexion is reversible, and the two attachment paths stay connected',async()=>{
 const m=await import('../dist/atlas-patella.js').catch(()=>null);
 assert.equal(typeof m?.patellaPoseAt,'function');
 const rest=m.patellaPoseAt(0),mid=m.patellaPoseAt(50),deep=m.patellaPoseAt(100);
 assert.deepEqual(rest.patella,[223,131]);
 assert.deepEqual(rest.tubercle,[209,203]);
 assert.ok(rest.patella[1]<mid.patella[1]&&mid.patella[1]<deep.patella[1]);
 assert.ok(rest.tubercle[0]>mid.tubercle[0]&&mid.tubercle[0]>deep.tubercle[0]);
 assert.ok([rest,mid,deep].every(p=>Math.abs(Math.hypot(p.tubercle[0]-188,p.tubercle[1]-169)-Math.hypot(21,34))<1e-8));
 assert.deepEqual(m.patellaPoseAt(-1),rest);
 assert.deepEqual(m.patellaPoseAt(101),deep);
});
test('enhancement connects native input to the picture and announces descriptive phases',async()=>{
 const m=await import('../dist/atlas-patella.js').catch(()=>null);
 assert.equal(typeof m?.mountPatella,'function');
 const node=()=>({value:'0',hidden:true,textContent:'',attrs:{},events:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.events[k]=v;}});
 const items=Object.fromEntries(['controls','progress','stage','tibia','bone','quad','ligament'].map(k=>[k,node()]));
 const root={dataset:{},querySelector:s=>items[s.slice('[data-patella-'.length,-1)]};
 m.mountPatella(root);
 assert.equal(items.controls.hidden,false);
 const start=items.ligament.attrs.d;
 items.progress.value='100';items.progress.events.input();
 assert.equal(items.progress.attrs['aria-valuetext'],'Глибше згинання');
 assert.notEqual(items.ligament.attrs.d,start);
 items.progress.value='0';items.progress.events.input();
 assert.equal(items.ligament.attrs.d,start);
});
