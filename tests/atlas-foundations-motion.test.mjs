import assert from 'node:assert/strict';
import test from 'node:test';
import {renderFoundation,renderFoundationTemplates,mountFoundationMotion} from '../src/atlas/foundations.mjs';
test('each overview has only its own staged diagram and a hidden-until-ready control',()=>{
 const brain=renderFoundation('brain','overview'),gut=renderFoundation('gut','overview');
 assert.match(brain,/data-foundation-motion="synapse"/);
 assert.doesNotMatch(brain,/data-foundation-motion="peristalsis"/);
 assert.match(gut,/data-foundation-motion="peristalsis"/);
 assert.doesNotMatch(gut,/data-foundation-motion="synapse"/);
 assert.match(brain,/data-af-motion-button[^>]* hidden/);
 assert.match(renderFoundationTemplates().split('<noscript>')[1],/Перистальтична хвиля/);
 assert.match(renderFoundationTemplates().split('<noscript>')[1],/Сигнал у синапсі/);
});
test('explicit button steps are reversible and expose one current phase',()=>{
 const phases=Array.from({length:3},()=>({attrs:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}}));
 const button={hidden:true,addEventListener(k,fn){this.click=fn;}};
 const root={dataset:{},querySelector:()=>button,querySelectorAll:()=>phases};
 mountFoundationMotion(root);
 assert.equal(root.dataset.afMotionStage,'0');
 assert.equal(button.hidden,false);
 assert.equal(phases[0].attrs['aria-current'],'step');
 button.click();
 assert.equal(root.dataset.afMotionStage,'1');
 assert.equal(phases[0].attrs['aria-current'],undefined);
 assert.equal(phases[1].attrs['aria-current'],'step');
 button.click();button.click();
 assert.equal(root.dataset.afMotionStage,'0');
});
