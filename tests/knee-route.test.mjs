import assert from 'node:assert/strict';
import fs from 'node:fs';
import {catalog, learningHref, learningLocation} from '../src/platform/catalog.mjs';
import {learningNavigationHTML} from '../src/platform/shell.mjs';
import {contextLink} from '../src/platform/materials.mjs';
import {exercises, bodyRegions} from '../dist/exercises-data.js';
import {filterExercises} from '../dist/exercises.js';
const base='https://evidence.invalid/evidence-ua/';
const knee=catalog.paths.find(p=>p.id==='knee');
assert.ok(knee,'Knee learning route exists');
const steps=knee.steps.map((_,i)=>new URL(learningHref('knee',i),base));
assert.equal(steps.length,3);
assert.equal(steps[0].hash,'#atlas-detail');
assert.equal(steps[1].hash,'#atlas-patella');
assert.deepEqual(steps.slice(0,2).map(u=>[u.searchParams.get('zone'),u.searchParams.get('tab')]),[['knee','anatomy'],['knee','anatomy']]);
assert.equal(steps[2].searchParams.get('region'),'knee');
assert.equal(steps[2].searchParams.get('type'),'coordination');
assert.ok(!steps[2].searchParams.has('e'),'No standalone knee video is asserted');
assert.equal(bodyRegions.knee,'Коліно');
const filtered=filterExercises(exercises,Object.fromEntries(steps[2].searchParams));
assert.deepEqual(filtered.map(item=>item.slug),['rukhovyi-kompleks-navychky']);
assert.equal(filtered[0].editorial.reviewStatus,'video_checked');
assert.equal(filtered[0].editorial.claimReviewStatus,'not_assessed');
assert.deepEqual(filtered[0].relatedClaimIds,[]);
for(const [i,step] of steps.entries()){
 const position=learningLocation(step);
 assert.equal(position?.index,i);
 assert.equal(learningLocation(contextLink(step))?.index,i,'Share keeps the exact step and filters');
 assert.match(learningNavigationHTML(position),new RegExp('Крок '+(i+1)+' із 3'));
 const file=step.pathname.split('/').pop();
 if(step.hash)assert.ok(fs.readFileSync('dist/'+file,'utf8').includes('id="'+step.hash.slice(1)+'"'));
}
for(const [step,key,value] of [[1,'zone','shoulder'],[1,'tab','research'],[2,'region','full_body'],[2,'type','screen_or_test']]){
 const off=new URL(steps[step]);off.searchParams.set(key,value);
 assert.equal(learningLocation(off),null);
}
const detail=new URL(steps[2]);detail.searchParams.set('e','test-koordinatsiyi');
assert.equal(learningLocation(detail),null,'An exercise detail is not the filtered library step');
assert.match(fs.readFileSync('dist/index.html','utf8'),/data-home-path="knee"/);
console.log('Knee route: three real steps, stable filtered video, exact URL sharing, and no claim upgrade.');
