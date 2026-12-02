import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('spine anatomy includes the motion scene, real practice link, and research',()=>{
 const html=readFileSync('dist/atlas.html','utf8'),js=readFileSync('dist/atlas.js','utf8');
 assert.match(js,/data-spine-hub[^\n]+spineBendMarkup\(\)/);
 const t=html.match(/<template id="atlas-spine-bend-template">([\s\S]*?)<\/template>/)?.[1]||'';
 assert.match(t,/type="range"/);assert.match(t,/data-bend-controls hidden/);
 assert.match(t,/spyna-mobilnist-kompleks/);assert.match(t,/29395226/);
 for(const label of ['Таз','Поперековий відділ','Грудний відділ'])assert.ok(t.includes(label));
});
test('the three parts remain a connected chain throughout and reset at the stop',async()=>{
 const m=await import('../dist/atlas-spine-bend.js').catch(()=>null);
 assert.equal(typeof m?.bendPoseAt,'function');
 const start=m.bendPoseAt(0),end=m.bendPoseAt(100);
 assert.deepEqual(start.pelvis.origin,[145,236]);
 assert.ok(end.head[0]>start.head[0]&&end.head[1]>start.head[1]);
 assert.notEqual(end.thorax.angle,end.lumbar.angle);
 for(const n of [0,25,50,75,100]){
  const p=m.bendPoseAt(n);
  for(const [a,b,d] of [[p.pelvis.origin,p.lumbar.origin,Math.hypot(13,35)],[p.lumbar.origin,p.thorax.origin,Math.hypot(4,49)],[p.thorax.origin,p.head,Math.hypot(16,67)]]){
   assert.ok(Math.abs(Math.hypot(b[0]-a[0],b[1]-a[1])-d)<1e-6);
  }
 }
 assert.deepEqual(m.bendPoseAt(-1),start);assert.deepEqual(m.bendPoseAt(101),end);
});
test('native progress updates the diagram and phase without autoreplay',async()=>{
 const m=await import('../dist/atlas-spine-bend.js').catch(()=>null);
 assert.equal(typeof m?.mountSpineBend,'function');
 const node=()=>({value:'0',hidden:true,textContent:'',attrs:{},on:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.on[k]=v;}});
 const nodes=Object.fromEntries(['controls','progress','stage','pelvis','lumbar','thorax'].map(k=>[k,node()]));
 m.mountSpineBend({dataset:{},querySelector:q=>nodes[q.slice('[data-bend-'.length,-1)]});
 assert.equal(nodes.controls.hidden,false);
 const start=nodes.thorax.attrs.transform;
 nodes.progress.value='100';nodes.progress.on.input();
 assert.equal(nodes.stage.textContent,'Глибший нахил');
 assert.notEqual(nodes.thorax.attrs.transform,start);
 nodes.progress.value='0';nodes.progress.on.input();
 assert.equal(nodes.thorax.attrs.transform,start);
});
