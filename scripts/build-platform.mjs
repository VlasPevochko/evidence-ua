import fs from 'node:fs';
// Match the complete cache version: legacy ?v=2 must never rewrite ?v=20.
const bumpVersion=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
import {readBase} from './site-url.mjs';
const SITE_BASE=readBase();
import {learningNotesHTML} from '../src/platform/learning-notes.mjs';
import {catalog} from '../src/platform/catalog.mjs';
import {homeLearningHTML} from '../src/platform/learning-ui.mjs';
import {homeSpectrumHTML} from '../src/platform/home-spectrum.mjs';
import {homeDirectionsHTML,shownSubtitle} from '../src/platform/home-directions.mjs';
import {materials} from '../src/platform/materials.mjs';
import {homeFreshGridHTML} from '../src/platform/home-fresh.mjs';
import {atlasZonesFrom,withAtlasZones} from '../src/platform/home-atlas-sky.mjs';
import {journalDays,signSVG as changesSignSVG,DATA_URL as CHANGES_DATA_URL} from '../src/platform/home-changes-timeline.mjs';
import {homeClaimHTML,HOME_CLAIM_ID} from '../src/platform/home-claim.mjs';
import {confidenceLabels} from '../src/evidence/core/components.mjs';
import {creatineClaims,creatineSources,evidenceRecordsByClaimId} from '../dist/evidence/data.js';
import {shelfSignSVG,signHTML,placeSign,libraryClaimCounts} from '../src/platform/home-row-signs.mjs';
import {comparisonStatus} from '../dist/compare-status.js';
import {renderNight} from '../src/sleep/night.mjs';
import {buildAtlasFoundations} from './build-atlas-foundations.mjs';
// Дані, з яких збирається блок «Нове на сайті» (T4): ті самі модулі, що вантажать сторінки розборів, схем і журналу.
import {STUDIES} from '../dist/research-data.js';
import {miniInterval} from '../dist/research-chart.js';
import {CHANGES,SCIENCE,TAGS} from '../dist/changes-data.js';
import {SCENES} from '../dist/mechanisms-page.js';
import {restoreCombined} from './combined-source.mjs';
// Етап 3 (docs/HOME_SPLIT_PLAN.md): спершу повертаємо в dist/index.html спільний документ «головна + розбори».
restoreCombined(process.cwd());
for(const area of catalog.areas.filter(a=>a.available))for(const href of [area.href,...area.units.map(u=>u.href)]){
  const file='dist/'+href.replace(/^\.\//,'').split(/[?#]/)[0];
  if(!fs.existsSync(file))throw Error('Catalog page missing: '+file);
}
fs.writeFileSync('dist/platform-catalog.js',fs.readFileSync('src/platform/catalog.mjs','utf8').replace("'../evidence/core/entities.mjs'","'./evidence/entities.js?v=54'"));
const positions={muscle:'18.5%',nutrition:'34%',supplements:'50%',cell:'3%',movement:'3%',sleep:'75%'};
const homeTopics=catalog.areas.filter(a=>a.available).map(a=>({id:a.id,title:a.title,subtitle:shownSubtitle(a.lab),href:a.id==='supplements'?'#supplement-library':a.href,state:a.state,position:positions[a.id]||'50%'}));
const homeDirections=homeDirectionsHTML(homeTopics);
fs.writeFileSync('dist/home-catalog.js','// Generated from the shared catalog. Available pages only.\nwindow.EvidenceUAHomeTopics='+JSON.stringify(homeTopics)+';\n');
fs.writeFileSync('dist/home-feedback.js',fs.readFileSync('src/platform/home-feedback.mjs','utf8').replace("'./materials.mjs'","'./platform-materials.js?v=109'"));
fs.writeFileSync('dist/platform-materials.js',fs.readFileSync('src/platform/materials.mjs','utf8').replace("'./catalog.mjs'","'./platform-catalog.js?v=102'").replace("'../evidence/core/entities.mjs'","'./evidence/entities.js?v=59'").replace("'../atlas/points.mjs'","'./atlas-points.js?v=2'"));
fs.writeFileSync('dist/platform-tools.js',fs.readFileSync('src/platform/quick-tools.mjs','utf8').replace("'./materials.mjs'","'./platform-materials.js?v=109'"));
fs.writeFileSync('dist/platform-next-steps.js',fs.readFileSync('src/platform/next-steps.mjs','utf8'));
fs.writeFileSync('dist/platform-terms.js',fs.readFileSync('src/platform/terms.mjs','utf8'));
fs.writeFileSync('dist/platform-shell.js',fs.readFileSync('src/platform/shell.mjs','utf8').replace("'./next-steps.mjs'","'./platform-next-steps.js?v=6'").replace("'./terms.mjs'","'./platform-terms.js?v=5'").replace("'./catalog.mjs'","'./platform-catalog.js?v=102'").replace("'./quick-tools.mjs'","'./platform-tools.js?v=109'").replace("'./site-header.mjs'","'./site-header.js?v=20'"));
fs.writeFileSync('dist/platform-learning.js',fs.readFileSync('src/platform/learning-ui.mjs','utf8').replace("'./catalog.mjs'","'./platform-catalog.js?v=102'").replace("'./home-row-signs.mjs'","'./home-row-signs.js?v=2'"));
fs.writeFileSync('dist/home-row-signs.js',fs.readFileSync('src/platform/home-row-signs.mjs','utf8'));
fs.writeFileSync('dist/home-picker.js',fs.readFileSync('src/platform/home-picker.mjs','utf8'));
fs.writeFileSync('dist/home-lens.js',fs.readFileSync('src/platform/home-lens.mjs','utf8').replace("'./home-picker.mjs'","'./home-picker.js?v=2'"));
fs.writeFileSync('dist/directions.js',fs.readFileSync('src/platform/directory.mjs','utf8').replace("'./catalog.mjs'","'./platform-catalog.js?v=102'").replace("'./materials.mjs'","'./platform-materials.js?v=109'").replace("'./quick-tools.mjs'","'./platform-tools.js?v=109'").replace("'./learning-ui.mjs'","'./platform-learning.js?v=89'").replace("'./site-header.mjs'","'./site-header.js?v=20'"));
for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.html'))){const path='dist/'+file;const old=fs.readFileSync(path,'utf8'),next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=54(?![0-9.])/g,'platform-shell.js?v=59').replace(/(?<![A-Za-z0-9_-])nutrition-lab\.js\?v=55(?![0-9.])/g,'nutrition-lab.js?v=59').replace(/(?<![A-Za-z0-9_-])cell-lab\.js\?v=56(?![0-9.])/g,'cell-lab.js?v=59').replace(/(?<![A-Za-z0-9_-])muscle-lab\.js\?v=58(?![0-9.])/g,'muscle-lab.js?v=59').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=57(?![0-9.])/g,'home-feedback.js?v=59');if(next!==old)fs.writeFileSync(path,next);}
console.log('Shared catalog validated and copied. No scientific conclusions changed.');
const homeFile='dist/index.html';
const home=fs.readFileSync(homeFile,'utf8');
const withRoutes=home.replace(/<!-- EUA_HOME_SPECTRUM_START -->[\s\S]*?<!-- EUA_HOME_SPECTRUM_END -->/,'<!-- EUA_HOME_SPECTRUM_START -->'+homeSpectrumHTML()+'<!-- EUA_HOME_SPECTRUM_END -->').replace(/<!-- EUA_HOME_LEARNING_START -->[\s\S]*?<!-- EUA_HOME_LEARNING_END -->/,'<!-- EUA_HOME_LEARNING_START -->'+homeLearningHTML()+'<!-- EUA_HOME_LEARNING_END -->').replace(/<!-- EUA_HOME_DIRECTIONS_START -->[\s\S]*?<!-- EUA_HOME_DIRECTIONS_END -->/,'<!-- EUA_HOME_DIRECTIONS_START -->'+homeDirections+'<!-- EUA_HOME_DIRECTIONS_END -->');
if(withRoutes!==home)fs.writeFileSync(homeFile,withRoutes);
// Блок «Нове на сайті» (T4): три картки з даних. Яке дослідження показати в картці А, береться з ручного списку «Останні розбори» на самій головній
// (рішення власника D6): перше з тих, що мають графік. Нового поля дати в дослідженнях немає й не потрібно.
{
 const html=fs.readFileSync(homeFile,'utf8');
 if(!html.includes('<!-- EUA_HOME_FRESH_START -->')||!html.includes('<!-- EUA_HOME_FRESH_END -->'))throw Error('EUA_HOME_FRESH markers are missing in dist/index.html');
 const latest=(html.match(/<ul class="home-fresh-latest"[\s\S]*?<\/ul>/)||[''])[0];
 const featured=[...latest.matchAll(/research\.html#([a-z0-9-]+)/g)].map(match=>match[1]).find(id=>STUDIES.some(study=>study.id===id&&study.chart));
 if(!featured)throw Error('The «Останні розбори» list on the home has no write-up with a chart');
 const grid=homeFreshGridHTML({studies:STUDIES,latestStudyId:featured,changes:CHANGES,tags:TAGS,scenes:SCENES,miniInterval});
 let next=html.replace(/<!-- EUA_HOME_FRESH_START -->[\s\S]*?<!-- EUA_HOME_FRESH_END -->/,()=>'<!-- EUA_HOME_FRESH_START -->'+grid+'<!-- EUA_HOME_FRESH_END -->');
 // «Одне твердження наживо» під героєм (2026-11-17): збирається з тих самих записів, що й розбір креатину (dist/evidence/data.js).
 {
  const claim=creatineClaims.find(item=>item.id===HOME_CLAIM_ID),records=evidenceRecordsByClaimId[HOME_CLAIM_ID]||[];
  const source=creatineSources.find(item=>item.id===records[0]?.sourceId);
  const markers=/<!-- EUA_HOME_CLAIM_START -->[\s\S]*?<!-- EUA_HOME_CLAIM_END -->/;
  if(!markers.test(next))throw Error('EUA_HOME_CLAIM markers are missing in the home');
  next=next.replace(markers,()=>'<!-- EUA_HOME_CLAIM_START -->'+homeClaimHTML({claim,records,source},confidenceLabels)+'<!-- EUA_HOME_CLAIM_END -->');
 }
 // Знаки рядків (2026-11-15): «Оновлення» показує мініатюру графіка того самого розбору, що й перша картка; «Бібліотека» показує
 // стовпчик на кожну добавку зі списку бібліотеки, риска = одне розібране твердження (dist/compare-status.js). Обидва знаки з даних, не вручну.
 // Знак рядка «Оновлення» з 2026-12-04 — ритм журналу змін (рішення власника «3»), той самий малюнок, що й шкала в картці В.
 const signed=placeSign(placeSign(next,'FRESH',signHTML('fresh',changesSignSVG(journalDays(CHANGES,TAGS)))),'LIBRARY',signHTML('library',shelfSignSVG(libraryClaimCounts(next,comparisonStatus))));
 if(signed!==html)fs.writeFileSync(homeFile,signed);
}
{
 const html=fs.readFileSync(homeFile,'utf8');
 if(!html.includes('<details class="home-fresh-fold">')){
  const section=html.match(/<section class="home-fresh" aria-labelledby="home-fresh-title">[\s\S]*?<\/section>/);
  if(!section)throw Error('The home fresh section is missing in dist/index.html');
  const folded='<details class="home-fresh-fold"><summary><span class="home-fresh-fold-copy"><span class="home-fresh-fold-title">Оновлення</span><span class="home-fresh-fold-hint">Розбори, схеми й зміни на сайті</span></span></summary>'+section[0]+'</details>';
  fs.writeFileSync(homeFile,html.replace(section[0],folded));
 }
}
for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.html'))){
 const path='dist/'+file,old=fs.readFileSync(path,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=59(?![0-9.])/g,'platform-shell.js?v=60').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=59(?![0-9.])/g,'home-feedback.js?v=60').replace(/(?<![A-Za-z0-9_-])home-entry\.css\?v=57(?![0-9.])/g,'home-entry.css?v=60').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=59(?![0-9.])/g,'directions.js?v=60');
 if(next!==old)fs.writeFileSync(path,next);
}
const directoryPath='dist/directions.html';
const directorySource=fs.readFileSync(directoryPath,'utf8');
const materialNoun=({one:'матеріал',few:'матеріали',many:'матеріалів'})[new Intl.PluralRules('uk').select(materials.length)]||'матеріалів';
const directoryCounts=directorySource.replace(/(id="catalog-area-total">)\d+/,'$1'+homeTopics.length).replace(/(id="catalog-material-total">)\d+(<\/strong>)\s+матеріал(?:ів|и)?/,'$1'+materials.length+'$2 '+materialNoun).replace(/(id="catalog-path-total">)\d+/,'$1'+catalog.paths.length);
if(directoryCounts!==directorySource)fs.writeFileSync(directoryPath,directoryCounts);

// Cache references for the shared search experience.
for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.html'))){
 const path='dist/'+file,old=fs.readFileSync(path,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=60(?![0-9.])/g,'platform-shell.js?v=63').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=60(?![0-9.])/g,'home-feedback.js?v=63').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=60(?![0-9.])/g,'directions.js?v=63').replace(/(?<![A-Za-z0-9_-])platform\.css\?v=59(?![0-9.])/g,'platform.css?v=63');
 if(next!==old)fs.writeFileSync(path,next);
}
// The two learning pages use the existing static delivery and shared catalog.
fs.writeFileSync('dist/movement-model.js',fs.readFileSync('src/movement/model.mjs','utf8'));
fs.writeFileSync('dist/movement.js',fs.readFileSync('src/movement/page.mjs','utf8').replace("'./model.mjs'","'./movement-model.js?v=83'").replace("'./learning.mjs'","'./movement-learning.js?v=84'"));
fs.writeFileSync('dist/movement-learning.js',fs.readFileSync('src/movement/learning.mjs','utf8'));
// Схема ночі (2026-11-09, рішення власника 35): модуль даних доставляється окремим файлом, sleep.js підключає його з версією (при зміні модуля піднімайте ?v= тут).
fs.writeFileSync('dist/sleep-night.js',fs.readFileSync('src/sleep/night.mjs','utf8'));
// Точки карт болю плеча й коліна (рішення власника 2026-11-10): один модуль даних для карт, карток тем, пошуку й тестів.
fs.writeFileSync('dist/atlas-points.js',fs.readFileSync('src/atlas/points.mjs','utf8'));
fs.writeFileSync('dist/atlas-diagrams.js',fs.readFileSync('src/atlas/diagrams.mjs','utf8'));
buildAtlasFoundations();
fs.writeFileSync('dist/sleep.js',fs.readFileSync('src/sleep/page.mjs','utf8').replace("'./night.mjs'","'./sleep-night.js?v=1'"));
for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.html'))){
 const path='dist/'+file,old=fs.readFileSync(path,'utf8');
 let next=old.replace(/platform-shell\.js\?v=(?:63|81|82)/g,'platform-shell.js?v=83').replace(/directions\.js\?v=(?:63|70|82)/g,'directions.js?v=83') .replace(/(?<![A-Za-z0-9_-])home-catalog\.js\?v=82(?![0-9.])/g,'home-catalog.js?v=83').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=82(?![0-9.])/g,'home-feedback.js?v=83').replace(/(?<![A-Za-z0-9_-])home-coast\.css\?v=82(?![0-9.])/g,'home-coast.css?v=83').replace(/(?<![A-Za-z0-9_-])home-catalog\.js\?v=57(?![0-9.])/g,'home-catalog.js?v=83').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=63(?![0-9.])/g,'home-feedback.js?v=83').replace(/(?<![A-Za-z0-9_-])home-coast\.css\?v=80(?![0-9.])/g,'home-coast.css?v=83');
 if(file==='index.html')next=next.replace(/EVIDENCE UA \/ \d+ НАПРЯМІВ/g,'EVIDENCE UA / '+homeTopics.length+' НАПРЯМІВ').replace(/(class="home-direction-count" aria-hidden="true">)\d+</g,'$1'+homeTopics.length+'<').replace(/aria-label="(?:П’ять|Шість|\d+) напрямів Evidence UA"/g,'aria-label="'+homeTopics.length+' напрямів Evidence UA"');
 if(next!==old)fs.writeFileSync(path,next);
}

// Static explanatory notes remain readable without JavaScript. Only these marked fragments are regenerated.
fs.writeFileSync('dist/platform-glossary-data.js',fs.readFileSync('src/platform/glossary-data.mjs','utf8'));
fs.writeFileSync('dist/platform-glossary.js',fs.readFileSync('src/platform/glossary.mjs','utf8').replace("'./glossary-data.mjs'","'./platform-glossary-data.js?v=84'"));
for(const area of ['movement','sleep']){
 const file='dist/'+area+'.html',old=fs.readFileSync(file,'utf8');
 const marker=/<!-- EUA_LEARNING_NOTES_START -->[\s\S]*?<!-- EUA_LEARNING_NOTES_END -->/;
 if(!marker.test(old))throw Error('Learning notes marker missing: '+file);
 const next=old.replace(marker,'<!-- EUA_LEARNING_NOTES_START -->'+learningNotesHTML(area)+'<!-- EUA_LEARNING_NOTES_END -->');
 if(next!==old)fs.writeFileSync(file,next);
}
// Схема ночі на сторінці сну (рішення власника 35): нерухома розмітка між позначками збирається з даних src/sleep/night.mjs, тож видима й без JavaScript і не потребує ручної правки.
{
 const file='dist/sleep.html',old=fs.readFileSync(file,'utf8'),marker=/<!-- EUA_SLEEP_NIGHT_START -->[\s\S]*?<!-- EUA_SLEEP_NIGHT_END -->/;
 if(!marker.test(old))throw Error('Sleep night marker missing: '+file);
 const next=old.replace(marker,()=>'<!-- EUA_SLEEP_NIGHT_START -->'+renderNight()+'<!-- EUA_SLEEP_NIGHT_END -->');
 if(next!==old)fs.writeFileSync(file,next);
}

// Shared header assets and explicit cache versions on every document.
fs.copyFileSync('src/platform/site-header.mjs','dist/site-header.js');
fs.copyFileSync('src/platform/search.mjs','dist/platform-search.js');
fs.copyFileSync('src/platform/site-header.css','dist/site-header.css');
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=83(?![0-9.])/g,'platform-shell.js?v=84').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=83(?![0-9.])/g,'directions.js?v=84');if(next!==old)fs.writeFileSync(file,next);}

// Geometry fix must reach returning visitors as well as fresh loads.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=84(?![0-9.])/g,'platform-shell.js?v=85').replace(/(?<![A-Za-z0-9_-])\.\/directions\.js\?v=84(?![0-9.])/g,'./directions.js?v=85');if(next!==old)fs.writeFileSync(file,next);}

// The tools block folds into the one-line disclosure on the Atlas and Exercises pages too (pine theme rollout).
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=85(?![0-9.])/g,'platform-shell.js?v=86');if(next!==old)fs.writeFileSync(file,next);}

// Every page with the pine theme (data-pine) folds the tools line, whatever its area.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=86(?![0-9.])/g,'platform-shell.js?v=87');if(next!==old)fs.writeFileSync(file,next);}

// Study-UI pages (Nutrition, Cell Lab) keep their own compact tools row; only other pine pages fold it.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=87(?![0-9.])/g,'platform-shell.js?v=88');if(next!==old)fs.writeFileSync(file,next);}

// Pages that keep their own compact tools row opt out of the fold with data-pine-tools (Muscle Lab).
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=88(?![0-9.])/g,'platform-shell.js?v=89');if(next!==old)fs.writeFileSync(file,next);}

// Home: the share tool joins the folded «Про сайт» group (owner decision 2026-10-19), so the shell mounts it there.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=89(?![0-9.])/g,'platform-shell.js?v=90');if(next!==old)fs.writeFileSync(file,next);}

// Home: «Продовжити з місця» (останній відкритий матеріал, лише в браузері відвідувача).
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=90(?![0-9.])/g,'platform-shell.js?v=91');if(next!==old)fs.writeFileSync(file,next);}

// Вигляд сайту (тема й розмір тексту): модуль, стилі й ранній скрипт у <head> кожної сторінки (без мигання теми).
fs.copyFileSync('src/platform/appearance.mjs','dist/appearance.js');
const {earlyScript}=await import('../src/platform/appearance.mjs');
const appearanceHead=`<link rel="stylesheet" href="./appearance.css?v=1"><script>${earlyScript}</script><script type="module" src="./appearance.js?v=1"></script></head>`;
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');if(old.includes('eua-appearance-v1'))continue;const next=old.replace('</head>',appearanceHead);if(next!==old)fs.writeFileSync(file,next);}
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])appearance\.css\?v=1(?![0-9.])/g,'appearance.css?v=3');if(next!==old)fs.writeFileSync(file,next);}
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])appearance\.css\?v=2(?![0-9.])/g,'appearance.css?v=3');if(next!==old)fs.writeFileSync(file,next);}
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])appearance\.css\?v=3(?![0-9.])/g,'appearance.css?v=4');if(next!==old)fs.writeFileSync(file,next);}

// Посилання на розділ приводить саме до розділу (2026-11-02): відкриває згорнутий блок, доводить ціль до верху вікна, знаходить заголовок за ?section=.
fs.copyFileSync('src/platform/anchor-reveal.mjs','dist/anchor-reveal.js');
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');if(old.includes('anchor-reveal.js'))continue;const next=old.replace('</head>','<script type="module" src="./anchor-reveal.js?v=1"></script></head>');if(next!==old)fs.writeFileSync(file,next);}

// «Куди далі» внизу сторінок (модуль підключає shell): нова версія оболонки.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=91(?![0-9.])/g,'platform-shell.js?v=92');if(next!==old)fs.writeFileSync(file,next);}

// «Мій список» і підказки до термінів: нова версія оболонки та модуля «Куди далі».
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=92(?![0-9.])/g,'platform-shell.js?v=93').replace(/(?<![A-Za-z0-9_-])platform-next-steps\.js\?v=1(?![0-9.])/g,'platform-next-steps.js?v=4');if(next!==old)fs.writeFileSync(file,next);}

// Словник термінів: підказки отримали посилання «У словнику», тож модуль термінів і оболонка змінили версії.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=93(?![0-9.])/g,'platform-shell.js?v=94').replace(/(?<![A-Za-z0-9_-])platform-terms\.js\?v=1(?![0-9.])/g,'platform-terms.js?v=2');if(next!==old)fs.writeFileSync(file,next);}

// Картки для поширення й друк: у кожної сторінки своє превʼю (dist/og/<назва>.jpg, див. scripts/make-og-cards.mjs) і print.css.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,page=name.replace('.html',''),old=fs.readFileSync(file,'utf8');let next=old;
  if(fs.existsSync(`dist/og/${page}.jpg`)){
    next=next.replaceAll(SITE_BASE+'og-image.png',`${SITE_BASE}og/${page}.jpg`);
    const title=(next.match(/<title>([^<]+)<\/title>/)||[])[1];
    if(title)next=next.replace(/(<meta property="og:image:alt" content=")[^"]*(")/,`$1Картка сторінки: ${title.replaceAll('"','&quot;')}$2`);
  }
  if(!next.includes('print.css'))next=next.replace('</head>','<link rel="stylesheet" href="./print.css?v=1" media="print"></head>');
  if(next!==old)fs.writeFileSync(file,next);
}

// Модуль «Куди далі» отримав кнопку друку: нова версія модуля й оболонки.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-next-steps\.js\?v=2(?![0-9.])/g,'platform-next-steps.js?v=4').replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=94(?![0-9.])/g,'platform-shell.js?v=95');if(next!==old)fs.writeFileSync(file,next);}

// Шапка отримала кнопку пошуку: нова версія модуля шапки.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');/* 2026-11-17: з межею після цифри, інакше «v=20» читалось як «v=2» + «0» і ставало «v=30» */const next=old.replace(/site-header\.js\?v=2(?![0-9])/g,'site-header.js?v=3');if(next!==old)fs.writeFileSync(file,next);}

// Досьє на головній: тонка смуга «← Усі добавки» замість старого блоку інструментів (рішення власника 21.10.2026).
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=95(?![0-9.])/g,'platform-shell.js?v=96');if(next!==old)fs.writeFileSync(file,next);}

// Пошук знаходить добавки за темами (судоми, тиск, сон…) — нові ключові слова в platform-materials (22.10.2026). Каскад версій.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){const file='dist/'+name;const old=fs.readFileSync(file,'utf8');const next=old.replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=3(?![0-9.])/g,'site-header.js?v=5').replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=96(?![0-9.])/g,'platform-shell.js?v=97').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=83(?![0-9.])/g,'home-feedback.js?v=84').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=85(?![0-9.])/g,'directions.js?v=86').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=84(?![0-9.])/g,'directions.js?v=86').replace(/(?<![A-Za-z0-9_-])fat-burning\.js\?v=3(?![0-9.])/g,'fat-burning.js?v=4');if(next!==old)fs.writeFileSync(file,next);}

// Nutrition architecture (2026-10-25): shared discovery points to the separated physiology page.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=97(?![0-9.])/g,'platform-shell.js?v=98').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=86(?![0-9.])/g,'directions.js?v=98').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=84(?![0-9.])/g,'home-feedback.js?v=98').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=4(?![0-9.])/g,'site-header.js?v=5');
 if(next!==old)fs.writeFileSync(file,next);
}

// Muscle Lab guide (2026-10-26): new muscle units and search words in catalog/materials → cascade of versions.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=98(?![0-9.])/g,'platform-shell.js?v=99').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=98(?![0-9.])/g,'directions.js?v=99').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=98(?![0-9.])/g,'home-feedback.js?v=99').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=5(?![0-9.])/g,'site-header.js?v=6').replace(/(?<![A-Za-z0-9_-])platform-learning\.js\?v=83(?![0-9.])/g,'platform-learning.js?v=84');
 if(next!==old)fs.writeFileSync(file,next);
}

// Review corrections: refresh shared UI parents after changing their imports.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=99(?![0-9.])/g,'platform-shell.js?v=100').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=99(?![0-9.])/g,'directions.js?v=100').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=99(?![0-9.])/g,'home-feedback.js?v=100').replace(/(?<![A-Za-z0-9_-])platform-learning\.js\?v=84(?![0-9.])/g,'platform-learning.js?v=85').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=6(?![0-9.])/g,'site-header.js?v=7').replace(/(?<![A-Za-z0-9_-])navigation-v17\.js\?v=75(?![0-9.])/g,'navigation-v17.js?v=76').replace(/(?<![A-Za-z0-9_-])cell-lab\.js\?v=73(?![0-9.])/g,'cell-lab.js?v=74').replace(/(?<![A-Za-z0-9_-])muscle-lab\.js\?v=70(?![0-9.])/g,'muscle-lab.js?v=71').replace(/(?<![A-Za-z0-9_-])muscle-guide\.js\?v=2(?![0-9.])/g,'muscle-guide.js?v=3').replace(/(?<![A-Za-z0-9_-])digestion-viewer\.js\?v=2(?![0-9.])/g,'digestion-viewer.js?v=3').replace(/(?<![A-Za-z0-9_-])nutrition-lab\.js\?v=63(?![0-9.])/g,'nutrition-lab.js?v=64').replace(/(?<![A-Za-z0-9_-])fat-burning\.js\?v=4(?![0-9.])/g,'fat-burning.js?v=5');
 if(next!==old)fs.writeFileSync(file,next);
}

// Research page (2026-10-27): new material in the catalog and search → cascade of versions for everything that imports it.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=100(?![0-9.])/g,'platform-shell.js?v=101').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=100(?![0-9.])/g,'directions.js?v=101').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=100(?![0-9.])/g,'home-feedback.js?v=101').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=7(?![0-9.])/g,'site-header.js?v=8').replace(/(?<![A-Za-z0-9_-])page-pine\.css\?v=17(?![0-9.])/g,'page-pine.css?v=18');
 if(next!==old)fs.writeFileSync(file,next);
}

// Mechanisms page (2026-10-27): new material in the catalog and search → cascade of versions for everything that imports it.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=101(?![0-9.])/g,'platform-shell.js?v=102').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=101(?![0-9.])/g,'directions.js?v=102').replace(/(?<![A-Za-z0-9_-])home-feedback\.js\?v=101(?![0-9.])/g,'home-feedback.js?v=102').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=8(?![0-9.])/g,'site-header.js?v=9').replace(/(?<![A-Za-z0-9_-])fat-burning\.js\?v=6(?![0-9.])/g,'fat-burning.js?v=7').replace(/(?<![A-Za-z0-9_-])page-pine\.css\?v=18(?![0-9.])/g,'page-pine.css?v=19');
 if(next!==old)fs.writeFileSync(file,next);
}

// Follow-up audit fixes, synchronized with research/mechanisms on main.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const updates={'platform-shell.js?v=102':'platform-shell.js?v=103','directions.js?v=102':'directions.js?v=103','home-feedback.js?v=102':'home-feedback.js?v=103','site-header.js?v=9':'site-header.js?v=11','cell-lab.js?v=74':'cell-lab.js?v=75','muscle-lab.js?v=71':'muscle-lab.js?v=72','muscle-guide.js?v=3':'muscle-guide.js?v=4','digestion-viewer.js?v=3':'digestion-viewer.js?v=4','nutrition-lab.js?v=64':'nutrition-lab.js?v=65','fat-burning.js?v=7':'fat-burning.js?v=8','appearance.js?v=1':'appearance.js?v=2','compare-page.js?v=2':'compare-page.js?v=3'};
 let next=old;for(const [from,to] of Object.entries(updates))next=bumpVersion(next,from,to);
 if(next!==old)fs.writeFileSync(file,next);
}

// Owner-selected Spectrum homepage (2026-10-27): shared header/search behavior is refreshed, other pages keep their design.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 const next=old.replace(/(?<![A-Za-z0-9_-])platform-shell\.js\?v=103(?![0-9.])/g,'platform-shell.js?v=104').replace(/(?<![A-Za-z0-9_-])directions\.js\?v=103(?![0-9.])/g,'directions.js?v=104').replace(/(?<![A-Za-z0-9_-])site-header\.js\?v=10(?![0-9.])/g,'site-header.js?v=11').replace(/(?<![A-Za-z0-9_-])navigation-v17\.js\?v=76(?![0-9.])/g,'navigation-v17.js?v=77').replace(/(?<![A-Za-z0-9_-])fat-burning\.js\?v=8(?![0-9.])/g,'fat-burning.js?v=9');
 if(next!==old)fs.writeFileSync(file,next);
}

// Owner 2026-10-28: lower-home route outlines changed; refresh the module import parent.
{const path="dist/directions.html",old=fs.readFileSync(path,"utf8"),next=old.replaceAll("directions.js?v=104","directions.js?v=105");if(next!==old)fs.writeFileSync(path,next);}
// Owner-selected compact home routes; directory renderer unchanged, import cache refreshed.
{const path="dist/directions.html",old=fs.readFileSync(path,"utf8"),next=old.replaceAll("directions.js?v=105","directions.js?v=106");if(next!==old)fs.writeFileSync(path,next);}

// Палітра (2026-10-31): космічна за замовчуванням, зелена як варіант. Усі сторінки, крім головної (вона має власні стилі), підключають palette-cosmic.css перед appearance.css.
for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html')&&n!=='index.html')){
 const file='dist/'+name,old=fs.readFileSync(file,'utf8');
 if(old.includes('palette-cosmic.css'))continue;
 const next=old.replace(/<link rel="stylesheet" href="\.\/appearance\.css\?v=\d+">/,m=>'<link rel="stylesheet" href="./palette-cosmic.css?v=1">'+m);
 if(next!==old)fs.writeFileSync(file,next);
}
// Той самий етап: ранній скрипт у <head> тепер знає й про колір (data-palette="green"), тому старий скрипт замінюємо на новий скрізь, де він ще старий.
{
 const oldEarly="try{var a=JSON.parse(localStorage.getItem('eua-appearance-v1')||'{}'),d=document.documentElement,t=a.theme;if(t==='auto')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';if(t==='light')d.dataset.theme='light';if(a.text==='lg'||a.text==='xl')d.dataset.text=a.text}catch(e){}";
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  const next=old.replaceAll(oldEarly,earlyScript);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Той самий етап: усі таблиці стилів, де колір тепер береться з токенів, і модулі, що їх підключають, отримують нову версію в query-рядку,
// щоб браузер не змішав старий кеш (зелені літерали) з новою палітрою. Головна не отримує palette-cosmic.css і лишається як була
// (їй піднято лише версії спільних модулів). Заміна з межею слова: «fat-burning.css» не має чіпати «nutrition-fat-burning.css».
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={
  'platform-shell.js?v=104':'platform-shell.js?v=105','site-header.js?v=11':'site-header.js?v=12','directions.js?v=106':'directions.js?v=107','appearance.js?v=2':'appearance.js?v=3',
  'platform-terms.js?v=2':'platform-terms.js?v=3','platform-next-steps.js?v=3':'platform-next-steps.js?v=5','fat-burning.js?v=9':'fat-burning.js?v=10',
  'glossary-page.js?v=1':'glossary-page.js?v=2','map-page.js?v=2':'map-page.js?v=3','home-spectrum.js?v=1':'home-spectrum.js?v=2',
  'appearance.css?v=4':'appearance.css?v=5','platform.css?v=63':'platform.css?v=85','platform.css?v=83':'platform.css?v=85','atlas.css?v=8':'atlas.css?v=9','page-pine.css?v=19':'page-pine.css?v=20',
  'knee-pain-map.css?v=2':'knee-pain-map.css?v=3','shoulder-pain-map.css?v=1':'shoulder-pain-map.css?v=2','atlas-coordinate-map.css?v=3':'atlas-coordinate-map.css?v=4',
  'cell-lab.css?v=76':'cell-lab.css?v=77','study-ui.css?v=70':'study-ui.css?v=72','study-ui.css?v=71':'study-ui.css?v=72','cell-vcard.css?v=80':'cell-vcard.css?v=81',
  'changes-page.css?v=2':'changes-page.css?v=3','compare-page.css?v=1':'compare-page.css?v=2','directions-pine.css?v=2':'directions-pine.css?v=3','exercises.css?v=8':'exercises.css?v=9',
  'fat-burning.css?v=1':'fat-burning.css?v=3','fat-burning.css?v=2':'fat-burning.css?v=3','fat-burning-pine.css?v=3':'fat-burning-pine.css?v=4','glossary-page.css?v=2':'glossary-page.css?v=3',
  'map-page.css?v=1':'map-page.css?v=2','mechanisms-page.css?v=4':'mechanisms-page.css?v=5','movement.css?v=85':'movement.css?v=86','learning-notes.css?v=86':'learning-notes.css?v=87',
  'muscle-lab.css?v=74':'muscle-lab.css?v=75','digestion.css?v=3':'digestion.css?v=4','nutrition-lab.css?v=79':'nutrition-lab.css?v=80','nutrition-diets.css?v=89':'nutrition-diets.css?v=90',
  'nutrition-fat-burning.css?v=1':'nutrition-fat-burning.css?v=2','nutrition-navigation.css?v=1':'nutrition-navigation.css?v=3','nutrition-navigation.css?v=2':'nutrition-navigation.css?v=3',
  'research-page.css?v=3':'research-page.css?v=4','sleep.css?v=83':'sleep.css?v=84','supplements.css?v=3':'supplements.css?v=4','videos-page.css?v=3':'videos-page.css?v=4','experience.css?v=62':'experience.css?v=63',
  'evidence/evidence.css?v=57':'evidence/evidence.css?v=58','nutrition-timeline.css?v=29':'nutrition-timeline.css?v=30'
 };
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
 // Виправлення першої версії цього кроку: заміна без межі слова зачепила nutrition-fat-burning.css (став v=3), а має бути v=2.
 {const file='dist/nutrition-inside.html',old=fs.readFileSync(file,'utf8'),next=bump(old,'nutrition-fat-burning.css?v=3','nutrition-fat-burning.css?v=2');if(next!==old)fs.writeFileSync(file,next);}
}

// Форми карток і кнопок (2026-10-31): радіуси й підняті тіні карток у стилях сторінок тепер токени, космічний стиль задає їх у palette-cosmic.css.
// Нова версія в query-рядку для кожного зміненого стилю й модуля, що його підключає (інакше кеш змішав би старі стилі з новими). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'platform-shell.js?v=105':'platform-shell.js?v=106','site-header.js?v=12':'site-header.js?v=13','directions.js?v=107':'directions.js?v=108','appearance.js?v=3':'appearance.js?v=4','platform-terms.js?v=3':'platform-terms.js?v=5','platform-next-steps.js?v=5':'platform-next-steps.js?v=6','fat-burning.js?v=10':'fat-burning.js?v=11','glossary-page.js?v=2':'glossary-page.js?v=4','map-page.js?v=3':'map-page.js?v=4','home-spectrum.js?v=2':'home-spectrum.js?v=3','changes-page.js?v=5':'changes-page.js?v=6','home-spectrum.css?v=3':'home-spectrum.css?v=4','appearance.css?v=5':'appearance.css?v=6','atlas.css?v=9':'atlas.css?v=10','cell-lab.css?v=77':'cell-lab.css?v=78','cell-vcard.css?v=81':'cell-vcard.css?v=82','changes-page.css?v=3':'changes-page.css?v=4','compare-page.js?v=2':'compare-page.js?v=3','digestion.css?v=4':'digestion.css?v=5','directions-pine.css?v=3':'directions-pine.css?v=4','evidence/evidence.css?v=58':'evidence/evidence.css?v=59','exercises.css?v=9':'exercises.css?v=10','experience.css?v=63':'experience.css?v=64','fat-burning-pine.css?v=4':'fat-burning-pine.css?v=5','fat-burning.css?v=3':'fat-burning.css?v=4','glossary-page.css?v=3':'glossary-page.css?v=4','knee-pain-map.css?v=3':'knee-pain-map.css?v=4','learning-notes.css?v=87':'learning-notes.css?v=88','map-page.css?v=2':'map-page.css?v=3','mechanisms-page.css?v=5':'mechanisms-page.css?v=6','movement.css?v=86':'movement.css?v=87','muscle-lab.css?v=75':'muscle-lab.css?v=76','nutrition-diets.css?v=93':'nutrition-diets.css?v=94','nutrition-diets.css?v=94':'nutrition-diets.css?v=95','nutrition-diets.css?v=95':'nutrition-diets.css?v=96','nutrition-diets.css?v=96':'nutrition-diets.css?v=97','nutrition-fat-burning.css?v=2':'nutrition-fat-burning.css?v=3','nutrition-lab.css?v=80':'nutrition-lab.css?v=81','nutrition-navigation.css?v=3':'nutrition-navigation.css?v=4','nutrition-timeline.css?v=30':'nutrition-timeline.css?v=31','page-pine.css?v=20':'page-pine.css?v=21','palette-cosmic.css?v=1':'palette-cosmic.css?v=2','platform.css?v=85':'platform.css?v=86','research-page.css?v=4':'research-page.css?v=5','shoulder-pain-map.css?v=2':'shoulder-pain-map.css?v=3','sleep.css?v=84':'sleep.css?v=85','study-ui.css?v=72':'study-ui.css?v=73','supplements.css?v=4':'supplements.css?v=5','videos-page.css?v=4':'videos-page.css?v=5'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Журнал оновлень (2026-10-31): два нових записи про картинки (фіолетові картинки напрямів і картки для месенджерів).
// Нова версія сторінки журналу (вона імпортує changes-data.js?v=7), інакше кеш показав би старий список. Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'changes-page.js?v=6':'changes-page.js?v=7'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Фіолетові малюнки, плити під схемами й журнал (2026-11-01): нова версія файла палітри (нові правила плит і показу малюнків), page-pine.css (базове правило показу
// пари малюнків), directions.js (мініатюри каталогу мають пару) і сторінки журналу (вона імпортує changes-data.js?v=8). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'palette-cosmic.css?v=2':'palette-cosmic.css?v=3','page-pine.css?v=21':'page-pine.css?v=22','directions.js?v=108':'directions.js?v=109','changes-page.js?v=7':'changes-page.js?v=8'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Заголовки карток як на головній (2026-11-01): нова версія файла палітри (правило заголовків у космосі) і сторінки журналу (вона імпортує changes-data.js?v=9). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'palette-cosmic.css?v=3':'palette-cosmic.css?v=4','changes-page.js?v=8':'changes-page.js?v=9'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Назви сторінок як на головній (2026-11-01): нова версія файла палітри (правило для h1) і сторінки журналу (вона імпортує changes-data.js?v=10). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'palette-cosmic.css?v=4':'palette-cosmic.css?v=5','changes-page.js?v=9':'changes-page.js?v=10'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Шапка й меню як на головній (2026-11-01): нова версія файла палітри (правила шапки) і сторінки журналу (вона імпортує changes-data.js?v=11). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'palette-cosmic.css?v=5':'palette-cosmic.css?v=6','changes-page.js?v=10':'changes-page.js?v=11'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Без мазка під назвою сторінки (2026-11-01): нова версія файла палітри (правила прибирання мазка) і сторінки журналу (вона імпортує changes-data.js?v=12). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'palette-cosmic.css?v=6':'palette-cosmic.css?v=7','changes-page.js?v=11':'changes-page.js?v=12'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Пошук за ключовими словами (2026-11-01): матеріали (v=104) → інструменти, каталог напрямів, відгук на головній, оболонка сторінок; пошук (v=12) → шапка й головна (home-spectrum.js імпортує його сам); шапка (v=14) → оболонка, каталог і сторінка «Куди зникає жир?» (fat-burning.js імпортує її сам); журнал (v=13). Заміна з межею слова.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'site-header.js?v=13':'site-header.js?v=14','platform-shell.js?v=106':'platform-shell.js?v=107','directions.js?v=109':'directions.js?v=110','home-feedback.js?v=103':'home-feedback.js?v=104','home-spectrum.js?v=3':'home-spectrum.js?v=4','fat-burning.js?v=11':'fat-burning.js?v=12','changes-page.js?v=12':'changes-page.js?v=13'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Пошук по розділах сторінок (2026-11-02): пошук (v=13) → шапка (v=15) → сторінки, каталог напрямів, оболонка; головна (v=5) бере новий пошук; fat-burning бере нову шапку.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'site-header.js?v=14':'site-header.js?v=15','platform-shell.js?v=107':'platform-shell.js?v=108','directions.js?v=110':'directions.js?v=111','home-spectrum.js?v=4':'home-spectrum.js?v=5','fat-burning.js?v=12':'fat-burning.js?v=13','changes-page.js?v=13':'changes-page.js?v=14'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Згорнуті рядки головної з підказками (T6, 2026-11-02): стилі головної (v=5) і сторінка журналу (v=15).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'home-spectrum.css?v=4':'home-spectrum.css?v=5','changes-page.js?v=14':'changes-page.js?v=15'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Підписи кнопок-посилань на головній (T5, 2026-11-02): стилі головної (v=6: відступ у кнопці маршруту), стилі меню напрямів (home-lens v=5: стрілка не осиротіє) і сторінка журналу (v=16).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'home-spectrum.css?v=5':'home-spectrum.css?v=6','home-lens.css?v=4':'home-lens.css?v=5','changes-page.js?v=15':'changes-page.js?v=16'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Єдиний рядок «хто й коли перевірив» (T8, 2026-11-02): сторінка досліджень (research-page.js v=7: клас eua-stamp) і журнал (v=17). Стилі eua-stamp.css нові (v=1).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'research-page.js?v=6':'research-page.js?v=7','changes-page.js?v=16':'changes-page.js?v=17'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Мініатюри інтервальних графіків і «лінія інтервалу» (T1, 2026-11-02): сторінка розборів (research-page.js v=8, research-page.css v=6), стилі «Нове» (home-fresh.css v=2), журнал (v=18).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'research-page.js?v=7':'research-page.js?v=8','research-page.css?v=5':'research-page.css?v=6','home-fresh.css?v=1':'home-fresh.css?v=2','changes-page.js?v=17':'changes-page.js?v=18'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Три картки різної форми в блоці «Нове на сайті» (T4, 2026-11-02): стилі (home-fresh.css v=3) і журнал (v=19).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'home-fresh.css?v=2':'home-fresh.css?v=3','changes-page.js?v=18':'changes-page.js?v=19'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Значки типів джерел у розборах (T2, 2026-11-02): сторінка розборів (research-page.js v=9, research-page.css v=7; новий research-types.js v=1), палітра з новими токенами --st-N (palette-cosmic.css v=8), журнал (v=20).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'research-page.js?v=8':'research-page.js?v=9','research-page.css?v=6':'research-page.css?v=7','palette-cosmic.css?v=7':'palette-cosmic.css?v=8','changes-page.js?v=19':'changes-page.js?v=20'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Бічні примітки з джерелами на сторінці розборів (T3, 2026-11-02): research-page.js v=10, research-page.css v=8 (новий research-sidenote.js v=1), журнал (v=21).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'research-page.js?v=9':'research-page.js?v=10','research-page.css?v=7':'research-page.css?v=8','changes-page.js?v=20':'changes-page.js?v=21'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Пошук у шапці головної (T7, рішення D3, 2026-11-02): матеріали (v=105) → інструменти (v=105), каталог напрямів, відгук на головній, оболонка; пошук (v=14) → шапка (v=16) → сторінки, оболонка, каталог, fat-burning;
// головна: home-spectrum.js v=6 (імпортує пошук v=14), home-spectrum.css v=7 (поле й кнопка «Знайти»); індекс розділів (platform-sections.js v=2) бере в search.mjs; журнал (v=22).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'site-header.js?v=15':'site-header.js?v=16','platform-shell.js?v=108':'platform-shell.js?v=109','directions.js?v=111':'directions.js?v=112','home-feedback.js?v=104':'home-feedback.js?v=105','home-spectrum.js?v=5':'home-spectrum.js?v=6','home-spectrum.css?v=6':'home-spectrum.css?v=7','fat-burning.js?v=13':'fat-burning.js?v=14','changes-page.js?v=21':'changes-page.js?v=22'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// «Про проєкт» і спільне застереження (2026-11-03): шапка (v=17) веде на сторінку about.html; матеріали (v=106) → інструменти (v=106), каталог, відгук, оболонка (v=110);
// пошук (v=15) → шапка, головна (v=7), fat-burning (v=15); індекс розділів (v=3); журнал (v=23).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'site-header.js?v=16':'site-header.js?v=17','platform-shell.js?v=109':'platform-shell.js?v=110','directions.js?v=112':'directions.js?v=113','home-feedback.js?v=105':'home-feedback.js?v=106','home-spectrum.js?v=6':'home-spectrum.js?v=7','fat-burning.js?v=14':'fat-burning.js?v=15','changes-page.js?v=22':'changes-page.js?v=23'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Спільне застереження внизу кожної сторінки (2026-11-03): одне речення й посилання «Про проєкт» вставляються під час збірки (видно й без JavaScript, друкується).
// Текст у src/platform/site-notice.mjs, стилі в dist/site-notice.css. Збірка повторювана: стара вставка прибирається й ставиться свіжа.
{
 const {withSiteNotice}=await import('../src/platform/site-notice.mjs');
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8'),next=withSiteNotice(old);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Розбір добавки на головній (режим «стаття») у космічних кольорах і формах решти сайту (2026-11-03): лише на головній, лише під body[data-route-view="article"].
// Файл dist/home-article-cosmic.css генерує scripts/build-palette.mjs; тут його підключено до index.html один раз (збірка повторювана).
{
 const file='dist/index.html',old=fs.readFileSync(file,'utf8');
 if(!old.includes('home-article-cosmic.css')){
  const next=old.replace(/(<link rel="stylesheet" href="\.\/home-article\.css\?v=\d+">)/,'$1<link rel="stylesheet" href="./home-article-cosmic.css?v=1">');
  if(next===old)throw new Error('index.html: не знайдено home-article.css для вставки home-article-cosmic.css');
  fs.writeFileSync(file,next);
 }
}

// Картка «Клітини та органели» у каталозі показує головну картину сторінки «Клітина людини» (2026-11-03, власник): каталог (directions.js) v=114,
// стилі каталогу (directions-pine.css) v=5, сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=24) v=24. Файл картини dist/cell-atlas-card-v1.webp створює scripts/make-cell-card-art.py (збірка його не запускає).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'directions.js?v=115':'directions.js?v=116','directions-pine.css?v=4':'directions-pine.css?v=5','changes-page.js?v=23':'changes-page.js?v=24'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Картки Харчування, Добавок, Руху й Сну в каталозі показують справжні картини напрямів (2026-11-03, власник: «26 так»): каталог (directions.js) v=115, сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=25) v=25.
// Файли dist/card-thumb-*-v1(.-cosmic).webp створює scripts/make-direction-thumbs.py (збірка його не запускає). Стилі не змінювались (клас area-visual-photo уже є).
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'directions.js?v=114':'directions.js?v=115','changes-page.js?v=24':'changes-page.js?v=25'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Головна картина першою на сторінці «Клітина людини» на телефоні (2026-11-03, власник: «27 так»): стилі cell-vcard.css v=83 (порядок показу на екранах до 800 px);
// сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=26) v=26.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'cell-vcard.css?v=82':'cell-vcard.css?v=83','changes-page.js?v=25':'changes-page.js?v=26'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Один перемикач рівня на сторінці «Клітина людини» на телефоні (2026-11-03, власник: «28 +»): стилі cell-vcard.css v=84, сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=27) v=27.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'cell-vcard.css?v=83':'cell-vcard.css?v=84','changes-page.js?v=26':'changes-page.js?v=27'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Заголовки розборів добавок тонкі, із засічками (2026-11-03): home-article-cosmic.css 1 → 2 (нові правила заголовків). Версія журналу піднімається в станції нижче.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'home-article-cosmic.css?v=1':'home-article-cosmic.css?v=2'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Розбори добавок у кольорах і формах решти сайту та їхні заголовки (2026-11-04, рішення власника 30: гілку доведено до PR): два записи в журналі (новий день 2026-11-04),
// тож сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=28) v=28. Гілка писалась до PR #160–#162 і мала власні станції «changes-page.js 23 → 24» та «24 → 25»;
// під час злиття з main їх прибрано, бо версії журналу веде ланцюжок станцій вище (23 → … → 27), а ця станція додає в нього останню ланку.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'changes-page.js?v=27':'changes-page.js?v=28'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Журнал оновлень: записи про картки дієт (2026-11-05, рішення власника 32): карусель (PR #164), картинка для Stories і виділений результат (PR #163). Ці зміни вийшли на сайт 4 листопада без записів у журналі.
// Сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=29) v=29.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'changes-page.js?v=28':'changes-page.js?v=29'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Схема ночі, «Дивись також» і щільніший телефонний вигляд сторінки сну (2026-11-09, рішення власника 34–37): sleep.css 85 → 86 і sleep.js 82 → 83 (модуль схеми sleep-night.js підключається з ?v=1 у самому sleep.js).
// Три записи в журналі (новий день 2026-11-09), тож сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=30) v=30.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'sleep.css?v=85':'sleep.css?v=86','sleep.js?v=82':'sleep.js?v=83','changes-page.js?v=29':'changes-page.js?v=30'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Картки звичок на телефоні згортаються в рядки (2026-11-09, рішення власника «1 так»): sleep.css 86 → 87, sleep.js 83 → 84 (mountHabits).
// Новий запис у журналі (день 2026-11-09), тож сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=31) v=31.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'sleep.css?v=86':'sleep.css?v=87','sleep.js?v=83':'sleep.js?v=84','changes-page.js?v=30':'changes-page.js?v=31'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Схему ночі можна торкатися, «Дивись також» у стилі «рейки» (2026-11-09, рішення власника «3 так» і «5 так»): sleep.css 87 → 88, sleep.js 84 → 85. Два записи в журналі (день 2026-11-09),
// тож сторінка журналу (changes-page.js, вона імпортує changes-data.js?v=32) v=32.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'sleep.css?v=87':'sleep.css?v=88','sleep.js?v=84':'sleep.js?v=85','changes-page.js?v=31':'changes-page.js?v=32'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Рядки схеми ночі по 44 px на телефоні й на сенсорних екранах (2026-11-10, рішення власника «6 так»): sleep.css 88 → 89.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'sleep.css?v=88':'sleep.css?v=89'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Оновлення Атласу (2026-11-10, рішення власника «1-7 так», п. 1–6): atlas-redesign.css 2 → 3, atlas.js 7 → 8, обидві карти болю (скрипти) 3 → 4.
// Модуль даних atlas-points.js (v=1) імпортують atlas.js і скрипти карт: після зміни точок підняти його v= у цих трьох файлах.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'atlas-redesign.css?v=2':'atlas-redesign.css?v=3','atlas.js?v=7':'atlas.js?v=8','knee-pain-map.js?v=3':'knee-pain-map.js?v=4','shoulder-pain-map.js?v=3':'shoulder-pain-map.js?v=4',
  // Пошук знаходить зони й теми Атласу (platform-materials v=107): каскад матеріали → інструменти (107), каталог (116), відгук на головній (107), оболонка (111), пошук (16) → шапка (18), головна (8), fat-burning (16).
  'site-header.js?v=17':'site-header.js?v=18','platform-shell.js?v=110':'platform-shell.js?v=111','directions.js?v=115':'directions.js?v=116','home-feedback.js?v=106':'home-feedback.js?v=107','home-spectrum.js?v=7':'home-spectrum.js?v=8','fat-burning.js?v=15':'fat-burning.js?v=16','changes-page.js?v=32':'changes-page.js?v=33'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}
// EU-01: keep current-main home styles and invalidate the changed shared route modules.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={"platform-catalog.js?v=100":"platform-catalog.js?v=102","platform-materials.js?v=107":"platform-materials.js?v=109","platform-tools.js?v=107":"platform-tools.js?v=109","platform-learning.js?v=87":"platform-learning.js?v=89","platform-search.js?v=16":"platform-search.js?v=18","site-header.js?v=18":"site-header.js?v=20","platform-shell.js?v=111":"platform-shell.js?v=113","home-feedback.js?v=107":"home-feedback.js?v=109","directions.js?v=116":"directions.js?v=118","home-spectrum.js?v=8":"home-spectrum.js?v=10","fat-burning.js?v=16":"fat-burning.js?v=17","platform.css?v=86":"platform.css?v=87","atlas.js?v=9":"atlas.js?v=10","home-spectrum.css?v=7":"home-spectrum.css?v=8","home-lens.css?v=5":"home-lens.css?v=6","home-lens.css?v=6":"home-lens.css?v=7","home-lens.css?v=7":"home-lens.css?v=8","home-fresh.css?v=3":"home-fresh.css?v=4"};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Оновлення Атласу (2026-11-12, рішення власника «з першого до 12 одним PR»): запис у журналі (changes-data.js) і нова версія сторінки журналу 33 → 34.
// Файли самого Атласу (atlas.html, atlas.js, обидві карти, atlas-redesign.css, print.css на сторінці Атласу) змінено вручну, бо лише atlas.html їх підключає.
// Спільні модулі (platform-materials, platform-next-steps, site-header.css, print.css на решті сторінок) свідомо БЕЗ каскаду версій: див. docs/ATLAS-AUDIT-FIXES.md, «Межі».
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 // EU-01 also adds route-location notifications to the audited Atlas controller.
 const updates={'changes-page.js?v=33':'changes-page.js?v=35','atlas.js?v=10':'atlas.js?v=12'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}
// Лінза головної, рішення власника «давай всі 4» (2026-11-15): половини не виходять за сцену, у ядрі шість напрямів, підказка зникає раніше,
// текст не лягає на картину. Змінено стилі лінзи (v=9) і її скрипт (v=8); docs/HOME_LENS_FOUR_FIXES.md.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'home-lens.css?v=8':'home-lens.css?v=9','home-lens.js?v=7':'home-lens.js?v=8'};
 const file='dist/index.html',old=fs.readFileSync(file,'utf8');
 let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
 if(next!==old)fs.writeFileSync(file,next);
}
// Розбори добавок окремими сторінками, етап 2 (2026-11-17, docs/HOME_SPLIT_PLAN.md): посилання каталогу, шапки, журналу й Атласу ведуть
// на сторінки розборів, тож змінились спільні модулі й усе, що їх імпортує. Нові версії записано прямо в рядках вище й у сторінках;
// ця «станція» переводить сторінки зі старих версій, якщо хтось збирає сайт зі старого знімка dist.
{
 const bump=(text,from,to)=>text.replace(new RegExp('(?<![A-Za-z0-9_-])'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![0-9.])','g'),to);
 const updates={'atlas.js?v=11':'atlas.js?v=12','changes-page.js?v=34':'changes-page.js?v=35','directions.js?v=117':'directions.js?v=118','fat-burning.js?v=19':'fat-burning.js?v=20','glossary-page.js?v=3':'glossary-page.js?v=4','home-feedback.js?v=108':'home-feedback.js?v=109','home-spectrum.js?v=9':'home-spectrum.js?v=10','platform-shell.js?v=112':'platform-shell.js?v=113','platform-terms.js?v=4':'platform-terms.js?v=5','site-header.js?v=19':'site-header.js?v=20'};
 for(const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html'))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');
  let next=old;for(const [from,to] of Object.entries(updates))next=bump(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// 2026-11-14: invalidate the changed Atlas search metadata through every import parent.
// Authored consumers are updated in the same commit; repeating the build is idempotent.
{
 const updates={'atlas.js?v=12':'atlas.js?v=13','changes-data.js?v=35':'changes-data.js?v=36','changes-page.js?v=35':'changes-page.js?v=36','directions.js?v=118':'directions.js?v=119','fat-burning.js?v=20':'fat-burning.js?v=21','home-feedback.js?v=109':'home-feedback.js?v=110','home-spectrum.js?v=10':'home-spectrum.js?v=11','platform-materials.js?v=109':'platform-materials.js?v=110','platform-search.js?v=18':'platform-search.js?v=19','platform-shell.js?v=113':'platform-shell.js?v=114','platform-tools.js?v=109':'platform-tools.js?v=110','site-header.js?v=20':'site-header.js?v=21'};
 for(const name of fs.readdirSync('dist').filter(n=>/\.(html|js)$/.test(n))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');let next=old;
  for(const [from,to]of Object.entries(updates))next=bumpVersion(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Knee learning route: invalidate shared consumers without rewriting the tracked authored snapshots.
{
 const updates={'platform-catalog.js?v=102': 'platform-catalog.js?v=103', 'platform-learning.js?v=89': 'platform-learning.js?v=90', 'platform-materials.js?v=110': 'platform-materials.js?v=111', 'platform-search.js?v=19': 'platform-search.js?v=20', 'platform-shell.js?v=114': 'platform-shell.js?v=115', 'platform-tools.js?v=110': 'platform-tools.js?v=111', 'home-feedback.js?v=110': 'home-feedback.js?v=111', 'home-spectrum.js?v=11': 'home-spectrum.js?v=12', 'directions.js?v=119': 'directions.js?v=120', 'site-header.js?v=21': 'site-header.js?v=22'};
 for(const name of fs.readdirSync('dist').filter(n=>/\.(html|js)$/.test(n))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');let next=old;
  for(const [from,to]of Object.entries(updates))next=bumpVersion(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}

// Cache migration for the new specialist link, including generated import parents.
for (const name of fs.readdirSync('dist').filter(n=>n.endsWith('.html')||['platform-shell.js','fat-burning.js','directions.js'].includes(n))) {
 const file='dist/'+name, old=fs.readFileSync(file,'utf8');
 const next=old.replaceAll('site-header.js?v=22','site-header.js?v=23');
 if(next!==old)fs.writeFileSync(file,next);
}
// «Твердження збирається» і «Сузір'я тіла» на головній (рішення власника 2026-12-04, «Зливаєм»; docs/HOME_CLAIM_MOTION_AND_ATLAS_SKY.md).
// Рух картки твердження — копія чистого модуля. Сузір'я бере зони, їхні короткі назви й стани з самого Атласу
// (zoneMeta у dist/atlas.js і кнопки зон у dist/atlas.html); розбіжність або нова зона без місця на фігурі зупиняє збірку.
{
 fs.writeFileSync('dist/home-claim-motion.js',fs.readFileSync('src/platform/home-claim-motion.mjs','utf8'));
 const zones=atlasZonesFrom(fs.readFileSync('dist/atlas.js','utf8'),fs.readFileSync('dist/atlas.html','utf8'));
 fs.writeFileSync('dist/home-atlas-sky.js',withAtlasZones(fs.readFileSync('src/platform/home-atlas-sky.mjs','utf8'),zones));
}

// «Шкала змін» (рішення власника 2026-12-04; docs/HOME_CHANGES_TIMELINE.md): копія чистого модуля для браузера.
// Версію даних журналу модуль бере ту саму, що й сторінка журналу (dist/changes-page.js), інакше кеш дав би різні списки.
{
 const pageVersion=(fs.readFileSync('dist/changes-page.js','utf8').match(/changes-data\.js\?v=(\d+)/)||[])[1];
 if(!pageVersion)throw Error('dist/changes-page.js must import changes-data.js with a version');
 if(CHANGES_DATA_URL!==`./changes-data.js?v=${pageVersion}`)throw Error(`DATA_URL in src/platform/home-changes-timeline.mjs (${CHANGES_DATA_URL}) must use the journal page version v=${pageVersion}`);
 fs.writeFileSync('dist/home-changes-timeline.js',fs.readFileSync('src/platform/home-changes-timeline.mjs','utf8'));
}

// Аудит головної (рішення власника 2027-01-01, «Всі пункти»; docs/HOME_AUDIT_2027-01.md): назва кнопки «Аа» починається з видимого «Аа»
// (WCAG 2.5.3: голосове керування «натисни Аа» мусить її знайти). Модуль спільний для всіх сторінок, тож версія піднімається скрізь.
{
 const updates={'appearance.js?v=4':'appearance.js?v=5'};
 for(const name of fs.readdirSync('dist').filter(n=>/\.(html|js)$/.test(n))){
  const file='dist/'+name,old=fs.readFileSync(file,'utf8');let next=old;
  for(const [from,to]of Object.entries(updates))next=bumpVersion(next,from,to);
  if(next!==old)fs.writeFileSync(file,next);
 }
}
