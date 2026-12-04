import assert from 'node:assert/strict';
import fs from 'node:fs';
import {headerHTML} from '../src/platform/site-header.mjs';
const page=fs.readFileSync('dist/specialist.html','utf8');
for (const value of ['НУФВСУ','З 2015 року','Багаторазовий призер','килами міжхребцевих дисків','iGhDxtHc6IU','assets/personal-training.jpg']) {
  assert(page.includes(value),value);
}
assert(!/приватне прев|<iframe/i.test(page));
const posture=page.indexOf('id="posture-title"');
const cases=page.indexOf('id="cases"');
const consult=page.indexOf('id="consult"');
assert(posture>=0 && cases>posture && consult>cases);
assert(page.slice(posture,cases).includes('posture-example.jpg'));
for(const asset of ['client-training-1.jpg','client-training-2.jpg']){
  assert(page.slice(cases,consult).includes(asset));
  assert(fs.existsSync('dist/assets/'+asset));
}
assert(fs.existsSync('dist/assets/posture-example.jpg'));
assert(fs.existsSync('dist/assets/personal-training.jpg'));
for (const home of [false,true]) assert.match(headerHTML({home}),/href="\.\/specialist\.html"><svg[^<]*.*?Про спеціаліста/);
assert.match(fs.readFileSync('dist/about.html','utf8'),/href="\.\/specialist\.html">Про спеціаліста/);

const testimonial=page.indexOf('id="vidhuk-natalii"');
assert(testimonial>cases && testimonial<consult, 'testimonial before consultation');
const review=page.slice(testimonial,consult);
assert.match(review, /nataliia-training\.webp/);
assert.match(review, /<details>\s*<summary>Читати повний коментар<\/summary>[\s\S]+nataliia-instagram-comment\.png/);
assert.match(review, /Текст для копіювання[\s\S]+в білих халатах[\s\S]+на тренуваннях👍/);
assert.doesNotMatch(review, /<script|<iframe/);
for (const file of ['nataliia-training.webp','nataliia-instagram-comment.png']) {
  assert(fs.statSync('dist/assets/'+file).size>0);
}

const thirdStart=page.indexOf('id="case-three"');
assert(thirdStart>cases && thirdStart<testimonial, 'third case is in the photo section, separate from the testimonial');
const third=page.slice(thirdStart,page.indexOf('</article>',thirdStart));
for (const [view,caption] of [['front','Спереду'],['back','Зі спини']]) {
  const file='client-training-3-'+view+'.webp';
  assert(third.includes(file) && third.includes('<figcaption>'+caption+'</figcaption>'));
  assert(fs.statSync('dist/assets/'+file).size>0);
}
assert.doesNotMatch(third, /blockquote|відгук/i);
