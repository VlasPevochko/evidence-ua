// Щомісячна перевірка досліджень 01.01.2027: шість рішень власника («Всі пункти опрацюй»).
// Тест тримає саме ці зміни: виправлене число Zhang 2019, записані виправлення статей, нові джерела з власним погодженням,
// і те, що рівні впевненості не змінились (рівень CLM-000003 лише передано рецензенту).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {SourceCard} from '../src/evidence/core/components.mjs';
import {vitdBase, vitdModule} from '../src/evidence/supplements/vitd/module.mjs';
import {proteinBase} from '../src/evidence/supplements/protein/module.mjs';
import {magnesiumBase} from '../src/evidence/supplements/magnesium/module.mjs';
import {creatineMoreBase} from '../src/evidence/supplements/creatine-more/module.mjs';
import {caffeineBase} from '../src/evidence/supplements/caffeine/module.mjs';
import {collagenBase} from '../src/evidence/supplements/collagen/module.mjs';
import {electrolytesBase} from '../src/evidence/supplements/electrolytes/module.mjs';
import {betaAlanineBase} from '../src/evidence/supplements/beta-alanine/module.mjs';
import {creatineClaims} from '../src/evidence/creatine/claims.ts';
import {creatineSources} from '../src/evidence/creatine/sources.ts';
import {creatineEvidenceRecords} from '../src/evidence/creatine/evidenceRecords.ts';

// 1. Рендер картки джерела: виправлення показано українською, без сирого коду статусу й без тривоги «потрібен перегляд».
const base = {id: 'SRC-T', title: 'T', shortCitation: 'T', year: 2020, publicationType: 'systematic_review_meta_analysis', identifiers: {pmid: '1'}, lastChecked: '2027-01-01'};
const corrected = SourceCard({...base, sourceStatus: 'corrected', correction: {year: 2020, doi: '10.1/x', summary: 'змінено одне число.'}});
// Коротко на виду, пояснення — у згорнутому блоці; без блоку (advanced = false) пояснення стоїть у рядку.
assert(corrected.includes('Опубліковано виправлення (2020) · <a'));
assert(corrected.indexOf('Що виправлено (2020): змінено одне число.') > corrected.indexOf('<details>'), 'пояснення згорнуте');
assert(SourceCard({...base, sourceStatus: 'corrected', correction: {year: 2020, summary: 'змінено одне число.'}}, [], false).includes('Опубліковано виправлення (2020): змінено одне число.'));
assert(corrected.includes('href="https://doi.org/10.1/x"'));
assert(!corrected.includes('corrected') && !corrected.includes('Потрібен перегляд'), 'виправлення — не відкликання');
assert(!corrected.includes('Статус публікації ще не перевірено'));
const retracted = SourceCard({...base, sourceStatus: 'retracted'});
assert(retracted.includes('Потрібен перегляд пов’язаних Claims'), 'відкликання й далі вимагає перегляду');
assert(SourceCard({...base, sourceStatus: 'not_checked'}).includes('Статус публікації ще не перевірено.'));

// 2. Вітамін D: число смертності від раку за виправленням BMJ 2020.
const zhangCancer = vitdBase.records.find(r => r.id === 'EVR-000146');
assert.deepEqual([zhangCancer.result.estimate, zhangCancer.result.lowerCI, zhangCancer.result.upperCI], [0.85, 0.74, 0.97]);
assert(vitdBase.claims.find(c => c.id === 'CLM-000067').evidenceSummary.includes('0,85'));
assert(!vitdBase.claims.find(c => c.id === 'CLM-000067').evidenceSummary.includes('смертності від раку — 0,84.'));

// 3. Записані виправлення статей.
const correctedIds = {'SRC-000068': vitdBase, 'SRC-000066': vitdBase, 'SRC-000012': proteinBase, 'SRC-000097': magnesiumBase, 'SRC-000073': creatineMoreBase};
for (const [id, b] of Object.entries(correctedIds)) {
  const s = b.sources.find(x => x.id === id);
  assert.equal(s.sourceStatus, 'corrected', id);
  assert(s.correction?.summary?.length > 20, id + ': що змінено');
  assert.equal(s.correctionCheckedOn, '2027-01-01', id);
}
const morton = proteinBase.sources.find(s => s.id === 'SRC-000012');
assert.equal(morton.conflicts.status, 'reported');
assert(morton.conflicts.summary.includes('Dymatize Nutrition'));

// 4. Нові джерела й записи мають власне погодження від 01.01.2027 і не змінюють рівні впевненості.
const added = [
  [collagenBase, ['EVR-000233', 'EVR-000234'], 'CLM-000092', 'low'],
  [electrolytesBase, ['EVR-000235', 'EVR-000236'], 'CLM-000101', 'low'],
  [betaAlanineBase, ['EVR-000238'], 'CLM-000093', 'moderate'],
  [creatineMoreBase, ['EVR-000237'], 'CLM-000069', 'moderate'],
  [caffeineBase, ['EVR-000239'], 'CLM-000080', 'low']
];
for (const [b, ids, claimId, level] of added) {
  for (const id of ids) {
    const r = b.records.find(x => x.id === id);
    assert(r, id);
    assert.equal(r.claimId, claimId);
    assert.equal(r.publicationAcceptance.at, '2027-01-01', id + ': погодження цього оновлення, а не первісне');
    assert.equal(r.publicationAcceptance.formalScientificReview, false);
    assert.equal(r.reviewStatus, 'pending');
    assert(b.sources.some(s => s.id === r.sourceId), id + ': джерело є на картці');
  }
  assert.equal(b.claims.find(c => c.id === claimId).evidenceConfidence, level, claimId + ': рівень не змінено');
}
// Креатин 60+: спершу (PR #221) EVR-000237 стояв як «змішані результати», бо суперечив тексту v1.0; за рішенням власника «2 переглянь»
// формулювання CLM-000069 v1.1 прямо називає слабкий сигнал для вставання зі стільця, тож запис тепер його підтримує.
const sitToStand = creatineMoreBase.records.find(r => r.id === 'EVR-000237');
const creatine60 = creatineMoreBase.claims.find(c => c.id === 'CLM-000069');
assert.equal(sitToStand.direction, 'supports_claim');
assert.equal(sitToStand.relevance, 'partially_direct');
assert.equal(creatine60.version, '1.1');
assert(creatine60.statement.includes('слабкий сигнал') && creatine60.statement.includes('вставання зі стільця'));
assert(!creatine60.statement.includes('статистично не підтверджений'), 'старе формулювання v1.0 прибрано');
assert.equal(creatine60.shortStatement, 'Від 60 років — трохи більше сили разом із тренуваннями.');
assert.equal(creatine60.publicationAcceptance.at, '2027-01-01');

// 5. Кофеїн: рядок про дітей і підлітків, формулювання твердження те саме.
const energy = caffeineBase.claims.find(c => c.id === 'CLM-000080');
assert(energy.evidenceSummary.includes('У дітей і підлітків'));
assert.equal(energy.statement, 'Енергетики тимчасово підвищують систолічний тиск: у спокої приблизно на 5 мм рт. ст., під час навантаження — приблизно на 9.');

// 6. Вітамін D: новий пункт «Чого ми не стверджуємо».
assert(vitdModule.notClaimed.some(n => n.topic === 'Вітамін D збільшує м’язи й силу' && n.reason.includes('PMID 43162628')));

// 7. Креатин і нирки: новий огляд додано, рівень «помірний» не змінено, але передано рецензенту.
const kidney = creatineClaims.find(c => c.id === 'CLM-000003');
assert.equal(kidney.evidenceConfidence, 'moderate');
assert(kidney.confidenceRationale.uncertaintyNotes.some(n => n.includes('PMID 43050022') && n.includes('передано на перегляд рецензенту')));
assert(creatineSources.some(s => s.id === 'SRC-000124' && s.identifiers.pmid === '43050022'));
assert.deepEqual(creatineEvidenceRecords.filter(r => r.sourceId === 'SRC-000124').map(r => r.claimId).sort(), ['CLM-000003', 'CLM-000004']);

// 8. Готові сторінки показують зміни.
const vitdPage = fs.readFileSync('dist/supplement-vitd.html', 'utf8');
assert(vitdPage.includes('<b>0,85 </b> · 95% ДІ 0,74–0,97'));
assert(vitdPage.includes('Опубліковано виправлення (2020)'));
assert(fs.readFileSync('dist/supplement-protein.html', 'utf8').includes('Dymatize Nutrition'));
assert(fs.readFileSync('dist/creatine.html', 'utf8').includes('PMID 43050022'));
console.log('monthly research update 2027-01: ok');
