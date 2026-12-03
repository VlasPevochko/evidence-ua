import assert from 'node:assert/strict';
import fs from 'node:fs';
import {headerHTML} from '../src/platform/site-header.mjs';
const page=fs.readFileSync('dist/specialist.html','utf8');
for (const value of ['НУФВСУ','З 2015 року','Багаторазовий призер','килами міжхребцевих дисків','iGhDxtHc6IU','assets/personal-training.jpg']) {
  assert(page.includes(value),value);
}
assert(!/client-training|posture-example|приватне прев|<iframe/i.test(page));
assert(fs.existsSync('dist/assets/personal-training.jpg'));
for (const home of [false,true]) assert.match(headerHTML({home}),/href="\.\/specialist\.html"><svg[^<]*.*?Про спеціаліста/);
assert.match(fs.readFileSync('dist/about.html','utf8'),/href="\.\/specialist\.html">Про спеціаліста/);
