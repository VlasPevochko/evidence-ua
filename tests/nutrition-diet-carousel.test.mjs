import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dietCards} from '../src/nutrition-diets/catalog.mjs';
import {evidence} from '../src/nutrition-diets/evidence.mjs';
import {dietCatalogHTML} from '../src/nutrition-diets/render.mjs';

const html=dietCatalogHTML();
const css=fs.readFileSync('dist/nutrition-diets.css','utf8');
const carousel=fs.readFileSync('src/nutrition-diets/carousel.mjs','utf8');

assert(html.includes('data-diet-carousel role="region" aria-label="Карусель дієт"'),'the carousel is an accessible region');
assert(html.includes('data-diet-previous')&&html.includes('data-diet-next'),'previous and next controls are rendered');
assert(html.includes('data-diet-count aria-live="polite"'),'the active card counter is announced');
assert.equal((html.match(/class="nd-card"/g)||[]).length,dietCards.length,'all existing cards remain in the carousel');
for(const diet of dietCards){
 assert(html.includes(`id="diet-${diet.id}"`),`${diet.id}: card anchor remains stable`);
 // 2026-12-13 (рішення власника): замість пари SVG-малюнків плитка показує одне фото страви; деталі перевіряє tests/nutrition-diet-photos.test.mjs.
 assert(html.includes(`diet-photos/${diet.id}.webp?v=1`),`${diet.id}: the dish photo is cache-busted`);
}
assert(html.includes('nutrition-diets-carousel.js?v=2'),'the carousel controller is loaded');
assert(css.includes('.nd-grid[data-diet-carousel]{--nd-slide-width:38%;display:flex'),'desktop cards use a horizontal rail');
assert(css.includes('.nd-grid[data-diet-carousel]>.nd-card[open]{flex-basis:100%'),'the selected card expands within the rail');
assert(css.includes('--nd-slide-width:82%'),'the phone layout keeps the next card in view');
assert(css.includes('scroll-snap-type:x mandatory')&&css.includes('scroll-behavior:auto'),'the rail snaps and respects reduced motion');
// Колода (рішення власника 2026-12-13, «Так, колодою»): рейку рухає скрипт разом зі стосом, як у колоді вправ, тож браузер не гортає її сам.
const deckRule=css.match(/\.nd-grid\[data-diet-carousel\]\{overflow-x:hidden;touch-action:pan-y;scroll-snap-type:none;[^}]*\}/);
assert(deckRule,'the deck rail does not scroll or snap natively (no shaking: the script moves the rail and the stack in one frame)');
const reduced=css.slice(css.lastIndexOf('@media(prefers-reduced-motion:reduce)'));
assert(/\.nd-grid\[data-diet-carousel\]\{overflow-x:auto;touch-action:auto;scroll-snap-type:x mandatory/.test(reduced),'reduced motion keeps the plain native row that snaps');
assert(css.includes('.nd-grid[data-diet-carousel]>.nd-card[data-deck-under]{pointer-events:none}'),'cards under the top one do not catch taps');
assert(css.includes('.nd-grid[data-diet-carousel][data-diet-reading]>.nd-card[open]{flex-basis:100%;margin-inline:0}')&&carousel.includes("track.setAttribute('data-diet-reading','')"),'an opened card lies flat and fills the rail');
assert(!carousel.includes("behavior:reducedMotion?'auto':'smooth'")&&!carousel.includes("'smooth'"),'no native smooth scrolling that the stack would trail');
assert(carousel.includes("addEventListener('wheel'")&&carousel.includes('passive:false')&&carousel.includes("addEventListener('pointermove'"),'finger, pen and trackpad move the deck from the script');
assert(/const place=to=>\{\s*track\.scrollLeft=[^]*?update\(\);/.test(carousel),'place() moves the rail and draws the stack in the same call');

// Те саме, що й у колоді вправ: однакові числа для пози, верхньої картки, свайпу й пригальмовування.
const os=await import('node:os'),path=await import('node:path'),{pathToFileURL}=await import('node:url');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'diet-deck-'));
for(const file of['exercises-data.js','exercises.js'])fs.copyFileSync(path.join('dist',file),path.join(temp,file));
const exercises=await import(pathToFileURL(path.join(temp,'exercises.js')).href);
const diets=await import(pathToFileURL(path.resolve('dist/nutrition-diets-carousel.js')).href);
for(const p of[-1.2,-1,-0.6,-0.3,-0.012,0,0.4,0.6,1,2.5,3,3.5,5])for(const step of[286,412.6])assert.deepEqual(diets.deckPose(p,step),exercises.deckPose(p,step),`deckPose(${p}, ${step}) matches the exercise deck`);
for(const [left,step,total] of[[0,286,8],[958,286,8],[1e6,286,8],[-20,286,8],[500,0,8],[0,286,0]])assert.equal(diets.deckIndex(left,step,total),exercises.deckIndex(left,step,total));
for(const swipe of[{start:3,dx:-50,step:286,total:8},{start:3,dx:-30,step:286,total:8},{start:3,dx:60,step:286,total:8},{start:3,dx:-20,velocity:-0.8,step:286,total:8},{start:7,dx:-200,velocity:-1,step:286,total:8},{start:0,dx:-50,step:286,total:0}])assert.equal(diets.swipeTarget(swipe),exercises.swipeTarget(swipe),`swipeTarget ${JSON.stringify(swipe)} matches the exercise deck`);
for(const t of[0,0.25,0.5,1,2])assert.equal(diets.easeOut(t),exercises.easeOut(t));
fs.rmSync(temp,{recursive:true,force:true});
assert(carousel.includes("event.key==='ArrowLeft'")&&carousel.includes("event.key==='ArrowRight'"),'focused carousel supports keyboard navigation');
assert(carousel.includes('if(cards[index].open)cards[index].open=false'),'arrow navigation closes the expanded card');
assert(html.includes('data-story-share')&&html.includes('data-diet-story'),'existing scientific story cards remain available');
for(const diet of dietCards)assert(html.includes(`data-story-finding="${evidence[diet.id].findings[0][0]}"`),`${diet.id}: the reviewed story finding is retained`);

const page=fs.readFileSync('dist/nutrition.html','utf8');
assert(page.includes('nutrition-diets.css?v=97'),'the redesigned cards load the current stylesheet');
assert(page.includes('nutrition-diets-carousel.js?v=2'),'the generated page loads the carousel controller');

console.log(`Diet carousel: a calm deck like the exercises, accessible controls, ${dietCards.length} stable cards, dish photos, expanded details and keyboard navigation passed.`);
