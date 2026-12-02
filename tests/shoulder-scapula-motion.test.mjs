import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as learning from '../src/movement/learning.mjs';

const html=fs.readFileSync(new URL('../dist/movement.html',import.meta.url),'utf8');
test('the shoulder route shows a static posterior scene with an optional native slider and an exercise link',()=>{
 const lesson=html.match(/id="lesson-shoulder"[\s\S]*?<\/article>/)?.[0]||'';
 assert.match(lesson,/id="scapula-demo"/);
 assert.match(lesson,/<label for="scapula-progress">/);
 assert.match(lesson,/<input id="scapula-progress" type="range" min="0" max="100" value="0"/);
 assert.match(lesson,/id="scapula-controls"[^>]*hidden/);
 assert.match(lesson,/id="scapula-blade"[^>]*transform="rotate\(0 216 151\)"/);
 assert.match(lesson,/exercises\.html\?e=kontrol-lopatky&amp;path=shoulder&amp;lesson=2/);
});

test('the blade turns progressively and its socket stays joined to the upper arm',()=>{
 assert.equal(typeof learning.scapulaPoseAt,'function');
 const poses=[0,25,50,75,100].map(learning.scapulaPoseAt);
 assert.deepEqual(poses[0].socket,[250,145]);
 for(let i=1;i<poses.length;i++){
  const a=poses[i-1],b=poses[i];
  assert(b.blade>a.blade && b.arm>a.arm);
  assert(b.socket[1]<a.socket[1]);
  assert(Math.abs(Math.hypot(b.socket[0]-216,b.socket[1]-151)-Math.hypot(34,6))<1e-8);
 }
 assert.deepEqual(learning.scapulaPoseAt(-5),poses[0]);
 assert.deepEqual(learning.scapulaPoseAt(200),poses.at(-1));
 assert.deepEqual(learning.scapulaPoseAt(NaN),poses[0]);
});

test('native input updates both SVG pieces, announces the stage and keeps enhancement optional',()=>{
 assert.equal(typeof learning.mountScapulaDemo,'function');
 function node(){return {value:'0',textContent:'',hidden:true,attrs:{},events:{},setAttribute(key,value){this.attrs[key]=value;},addEventListener(key,fn){this.events[key]=fn;}};}
 const ids=Object.fromEntries(['scapula-controls','scapula-progress','scapula-stage','scapula-blade','scapula-arm'].map(id=>[id,node()]));
 learning.mountScapulaDemo({getElementById:id=>ids[id]});
 const input=ids['scapula-progress'];
 assert.equal(ids['scapula-controls'].hidden,false);
 assert.equal(input.attrs['aria-valuetext'],'Рука вздовж тіла');
 assert.equal(ids['scapula-blade'].attrs.transform,'rotate(0 216 151)');
 const restArm=ids['scapula-arm'].attrs.transform;
 input.value='50';input.events.input();
 assert.equal(input.attrs['aria-valuetext'],'Рука на рівні плеча');
 assert.notEqual(ids['scapula-arm'].attrs.transform,restArm);
 input.value='100';input.events.input();
 assert.equal(ids['scapula-stage'].textContent,'Рука над головою');
 input.value='0';input.events.input();
 assert.equal(ids['scapula-arm'].attrs.transform,restArm);
});
