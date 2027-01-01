# Historical baseline provenance

## Technical correction: absent confidence intervals

The review correction fixes a shared renderer that converted four `null` confidence intervals to `95% ДІ 0–0` (collagen EVR-000191–193 and citrulline EVR-000206). Scientific source data, confidence levels and every digest value remain unchanged. The two historical HTML comparisons call `tests/helpers/science_html_baseline.py` to restore only those four exact historical source-card tails in the comparison tree. The helper requires the exact source ID, outcome label, estimate and corrected missing-interval text; it cannot normalize other results. `science-baseline-normalization.test.mjs` verifies the historical hashes still match, a real zero-bound interval remains intact, and changed estimates, intervals or scientific text remain detectable.

The import omitted original Sites history. Two tests previously used `git show` against missing commits. These fixtures were derived from those **actual historical Git objects**, retrieved read-only from the original Sites source repository on 2026-10-14. They were not generated from current GitHub source or current production files.

- `first-visit-v59-science-digests.json`: source commit `9d174ef146c09936be2c615e1a663b7e4f7dbd29`, `dist/index.html`, original whole-file SHA-256 `6c3c2821ab78583e79b92fed898c4d85cffc6daba6c0c2842ad315d88f25a959`. The ten direct-body article sections are serialized with `lxml.html.tostring(section, encoding='utf-8')` and hashed with SHA-256. The test retains both article order and byte-content equality checks through their digests. These historical digests independently match the already-imported v56 article fixture.
- `visitor-v58-file-hashes.json`: source commit `b48b9d0f5858673f8c6f9985c1984c198847031d`. SHA-256 of the original eight raw blobs preserves the former byte-equality check, including the binary muscle artwork, without duplicating large files.

Recovered old objects are only local verification material. This PR adds the digest fixtures, not the old history or later Sites source. Never refresh these baselines from current output merely to make a failing test pass; any scientific-content change needs a reviewed, explicitly justified new baseline.

## Deliberate revision — 2026-10-18 (owner-approved)

By explicit approval of the site owner, three baselines were refreshed after reviewed content changes (not to silence a failing test):

- `home-v56-science-digests.json`, `first-visit-v59-science-digests.json`: article sections `creatine` and `supplement-{caffeine,vitd,magnesium,beta-alanine,citrulline,electrolytes}`. Reviewed diff: added PubMed study sources (with title, citation, DOI) so the source list matches the result blocks; replaced outdated "Основне джерело — …" sentences for vitamin D and magnesium; fixed Ukrainian grammatical cases; creatine claims CLM-000002/4/5/6/7 re-rated downward with stated reasons (risk of bias, inconsistency, imprecision, indirectness). `supplement-protein`, `-omega`, `-collagen` are unchanged.
- `visitor-v58-file-hashes.json`: only `src/evidence/creatine/claims.ts` and `src/evidence/supplements/dossiers.json` changed; other entries are untouched.

## PR #26 quality-gate integration

The retention tests continue to use these reviewed fixtures, including the revision above. The duplicate `retained-content-sha256.json` proposed in #26 used older content and a different raw-HTML serialization; it is removed rather than refreshed from current output.

The source-card accessibility change in #26 uses `h3` instead of `h4` under the creatine sources section. Both homepage retention tests normalize only those source-card headings to their historical tag before comparing the full article digest. All wording and article order remain protected; no digest is changed by this integration.

## Deliberate replacement — 2026-10-18 (owner-approved)

By explicit decision of the site owner, the 2D digestion schema on `nutrition-digestion.html` was replaced by the 3D «Шлях їжі» module (`src/evidence/digestion/`). The frozen hash in `v57-retained-page-hashes.json` is **not refreshed**; `muscle-flow.test.mjs` skips that one page, exactly as for `movement.html`. The new page is protected by `food-path.test.mjs`: retained share metadata, platform shell, the «Всмоктування ≠ виведення» reading section with its NIDDK/OpenStax links, model attribution, and Claims shown without a confidence level.

## Deliberate revision — 2026-10-18, protein card (owner-approved)

By explicit decision of the site owner («Картку протеїн конкретно оновлюємо»), only the `supplement-protein` digest in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json` was refreshed. The section now renders the approved protein module (`src/evidence/supplements/protein/module.mjs`, five Claims, wording approved 18.10.2026, confidence not assessed) through `scripts/build-protein.mjs`; the preliminary `DOS-PROTEIN` dossier panel is no longer rendered there. The h1, navigation to other supplements and the link to `protein-meta.html` are kept; the editorial practical notes are retained in a collapsed block. All other article digests are unchanged. New content is protected by `tests/protein-card.test.mjs`.

## Deliberate addition — 2026-10-21, berberine dossier (owner-approved)

By explicit decision of the site owner («Давай по новій добавці — Берберин», wording approved «Погоджую»), a new article section `supplement-berberine` was added after `supplement-electrolytes`. Its digest was **added** to `home-v56-science-digests.json` and `first-visit-v59-science-digests.json`; the ten existing digests are unchanged (verified before adding). Both retention tests now expect eleven sections. Content comes from `src/evidence/supplements/berberine/module.mjs` (six Claims, confidence not assessed) via `scripts/build-berberine.mjs` and is protected by `tests/berberine-card.test.mjs`.

## Deliberate revision — 2026-10-21, omega-3 and vitamin D cards (owner-approved)

By explicit decision of the site owner (chose «Омега-3 і вітамін D», wording approved «Ок»), only the `supplement-omega` and `supplement-vitd` digests were refreshed (all other digests verified unchanged). Both sections now render approved modules (`src/evidence/supplements/omega/`, `src/evidence/supplements/vitd/`, confidence not assessed) through `scripts/build-supplement-cards.mjs`; the preliminary `DOS-OMEGA` and `DOS-VITD` panels and the old study blocks are no longer rendered there. Protected by `tests/omega-vitd-cards.test.mjs`.

## Deliberate revision — 2026-10-21, protein card layout and dossier header (owner-approved)

Owner request: «протеїн треба картку покращити, там в цих картках ще стара шапка дивна з самого верху». Only the `supplement-protein` digest was refreshed: its five Claims now use the compact card + evidence drawer layout of the newer dossiers (statements, numbers, sources and status are unchanged). The header change is runtime/CSS only (shared site header kept in article view, slim «← Усі добавки» bar instead of the retired tools block), so no other digest changed. Protected by `tests/article-header.test.mjs` and `tests/protein-card.test.mjs`.

## Deliberate revision — 2026-10-21, creatine card (owner-approved)

Owner request: «Після виконуємо картку креатин» (with the attached creatine report); eight additional Claims approved «Погоджую» — new Claims are shown as «Рівень впевненості не оцінено», the eight existing Claims keep their previous levels. Only the `creatine` digest was refreshed in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json` (all ten other digests verified unchanged). The section keeps every existing Claim, statement, confidence level, source and the kidney/creatinine explanation; layout changed to the compact dossier form (effects chart and «Перш ніж приймати» first, mechanism, myths, sources and PubMed search folded). New content comes from `src/evidence/supplements/creatine-more/module.mjs` via `scripts/build-creatine-more.mjs`. The frozen files `src/evidence/creatine/{claims,sources,evidenceRecords}.ts` are unchanged (`visitor-v58-file-hashes.json` not refreshed); only the section order in `creatineModule.ts` moved `mechanism` after `kidney`. Protected by `tests/creatine-card.test.mjs`.

## Deliberate revision — 2026-10-21, caffeine card (owner-approved)

By explicit decision of the site owner (chose «Кофеїн», eight Claims approved «Так»), only the `supplement-caffeine` digest was refreshed in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json` (all ten other digests verified unchanged). The section now renders the approved module `src/evidence/supplements/caffeine/module.mjs` (eight Claims, confidence not assessed; numbers from PubMed abstracts, EFSA 2015 checked via the EUFIC summary and labelled so) through `scripts/build-supplement-cards.mjs` (new `scale: 'linear'` rows). The preliminary `DOS-CAFFEINE` panel, the old study block and the old practice/limits block are no longer rendered; `dossiers.json` is unchanged. Protected by `tests/caffeine-card.test.mjs` and the shared checks in `tests/omega-vitd-cards.test.mjs`.

## Deliberate revision — 2026-10-22, berberine in the supplement switcher (owner-approved)

Owner answer «1-2» to «Додати Берберин у перемикач добавок унизу інших карток?». A link `<a href="#supplement-berberine">Берберин</a>` was appended after «Електроліти» in every `.d-nav` supplement switcher (ten sections). The ten `supplement-*` digests were refreshed in both fixtures; before refreshing, removing exactly that link from the current HTML was verified to reproduce all previous digests, so no other content changed. `creatine` is unchanged (it has no `.d-nav`). Protected by `tests/berberine-card.test.mjs`.

## Deliberate revision — 2026-10-22, magnesium, collagen, beta-alanine, citrulline, electrolytes (owner-approved)

Owner answered «Всі» (all remaining supplements) and approved the 21 Claims «Так». Only the five digests `supplement-{magnesium,collagen,beta-alanine,citrulline,electrolytes}` were refreshed in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json`; all other digests (including caffeine, which shares the renderer) were verified unchanged. Each section now renders its approved module (`src/evidence/supplements/<name>/module.mjs`, confidence not assessed, numbers from PubMed abstracts) through `scripts/build-supplement-cards.mjs`; the preliminary `DOS-*` panels and old study blocks are no longer rendered, `dossiers.json` is unchanged. The renderer gained honest rows for results without a reported interval (hollow point + reported p-value) and labels non-95% intervals (Rowlands 2021: 90%). Protected by `tests/five-supplements-cards.test.mjs` and the shared checks in `tests/omega-vitd-cards.test.mjs`.

## Deliberate revision — 2026-10-22, provisional confidence levels (owner-approved)

Owner approved the proposed GRADE-informed provisional levels («Погоджую») for 53 supplement Claims (protein, berberine, omega-3, vitamin D, additional creatine, caffeine, magnesium, collagen, beta-alanine, citrulline, electrolytes); three normative / position-statement Claims (EFSA caffeine limits, magnesium UL, NATA overdrinking) intentionally stay «не оцінено». The digests of `creatine` and all ten `supplement-*` sections were refreshed: the changes are the confidence badges, the «Рівень впевненості» fact tile («попередній»), and the common-limits sentence about who rated certainty. No statement, number or source changed. The original eight creatine Claims (frozen `claims.ts`) keep their levels. Levels are frozen independently in `tests/approved-confidence-levels.mjs` and checked by `tests/five-supplements-cards.test.mjs` and every card test.

## Deliberate revision — 2026-10-22, shorter creatine page (owner-approved)

Owner answer «А: всі пункти» (including «креатин коротше»). Only the `creatine` digest was refreshed (all other digests verified unchanged). In «Як приймати» the simple regimen stays visible; loading phase, timing, note and source link moved into one folded block, and the duplicate second button to CLM-000006 was removed (one control per action). «Нирки ≠ креатинін» shows a one-line summary (wording already approved in «Перш ніж приймати»); the four-step explanation, note and evidence buttons are folded. No statement, number, confidence or source changed. Phone height 8 003 → 6 845 px. Checked in `tests/creatine-card.test.mjs`.

## Proposed revision — 2026-12-11, creatine strength intervals (awaiting owner review in this PR)

Owner request: «Треба поступово зміни вносити, давай почнемо» (reply to the review that the creatine strength numbers on the home and the creatine page had no error margins). The two strength Evidence Records of CLM-000001 (EVR-000001 upper body, EVR-000002 lower body) gained `lowerCI`, `upperCI` and `confidenceLevel: 95`, copied from the open full text of their own source (PMID 42765482, PMC13600305, sections 3.3.1–3.3.2): upper g = 0.54, 95% CI 0.37–0.71; lower g = 0.55, 95% CI 0.38–0.71 (the authors' estimate without one outlier, which the site already used). Extraction notes record the locators, prediction intervals, the trim-and-fill estimate and the authors' own GRADE rating. Estimates, Claims, confidence levels, sources and wording are unchanged.

Refreshed, and only these: the `creatine` digest in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json` (the section now shows the two intervals instead of «ДІ: див. першоджерело» / «ДІ не наведено»; the ten other digests were verified unchanged before refreshing), and the `src/evidence/creatine/evidenceRecords.ts` hash in `visitor-v58-file-hashes.json` (other six entries unchanged). This refresh counts as approved only once the owner merges the PR or says «зливай».

Same PR, later the same day: the owner chose «Помірна» for CLM-000001 («Помірна», 2026-12-11, in reply to the question whether the level should follow the source authors' own GRADE rating, low to moderate). `evidenceConfidence` went from `high` to `moderate`, the rationale now names the authors' rating, the trim-and-fill estimate and the prediction intervals; `provisional` stays `true`. Refreshed again, and only these: the `creatine` digest in both science baselines (the section's badge now reads MODERATE; the ten other digests unchanged) and the `src/evidence/creatine/claims.ts` hash in `visitor-v58-file-hashes.json`.

## Proposed revision — 2026-12-11, protein effect intervals (approved: owner merged, «Злити всі чотири», 2026-12-12)

Owner request: «Треба довести до ладу основні сторінки» (follow-up to the creatine-page standard, #213). The «Масштаб ефекту» bars of the protein dossier now show the 95% confidence interval of the protein effect: a whisker on the bar, a line «95% ДІ …» under it, a screen-reader label with both bounds, and one sentence in the footnote explaining the whisker. The values are not new: they come from the existing Evidence Records EVR-000016 (1RM +2.49 kg, 95% CI 0.64–4.33) and EVR-000017 (fat-free mass +0.30 kg, 95% CI 0.09–0.52), checked against the open full text of Morton 2018 (PMC5867436, Results, Figures 2–3, Table 1). The 2020 correction (PMC7513243) only adds a conflict-of-interest disclosure; no number changed. No Claim, statement, estimate, confidence level or source changed.

Refreshed, and only these: the `supplement-protein` digest in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json`. The ten other digests were verified unchanged before refreshing; the new CSS lives in the shared style block outside the article sections. Protected by `tests/protein-card.test.mjs`. This refresh counts as approved only once the owner merges the PR or says «зливай».

## Rendering correction — 2026-12-11, Ukrainian-only confidence badges (approved: owner merged, «Злити всі чотири», 2026-12-12)

Owner request: «Треба довести до ладу основні сторінки»; the review named the English codes in the badges («MODERATE — Помірна впевненість») as a wording problem. The badge now shows only the Ukrainian level name (`<b>Помірна впевненість</b>`); the English code stays in the data and in `confidenceLabels`. No confidence level, statement, number or source changed. No digest was refreshed: `restore_historical_confidence_badges` in `tests/helpers/science_html_baseline.py` puts the historical code back only when the badge's `data-confidence` and its Ukrainian name match exactly, so any change of a level still changes the digest. All eleven digests in both science baselines were verified unchanged.

## Proposed revision — 2027-01-01, monthly research check (approval: owner «Всі пункти опрацюй»; counts as approved once the owner merges the PR)

The scheduled monthly PubMed check (reviews entered 2026-11-01…2027-01-01, plus correction/retraction notices for all 72 site sources with a PMID) produced six decisions; the owner answered «Всі пункти опрацюй». No retracted source was found. No confidence level changed (`tests/approved-confidence-levels.mjs` untouched).

Refreshed, and only these eight digests in `home-v56-science-digests.json` and `first-visit-v59-science-digests.json`: `creatine`, `supplement-protein`, `-caffeine`, `-vitd`, `-magnesium`, `-collagen`, `-beta-alanine`, `-electrolytes`. `supplement-omega`, `-citrulline` and `-berberine` were verified unchanged. Before refreshing, a section-by-section diff against `main` showed only these changes:

- vitamin D: Zhang 2019 cancer mortality RR 0,84 (0,74–0,95) → 0,85 (0,74–0,97), per the BMJ correction (2020, doi 10.1136/bmj.m2329); new «Чого ми не стверджуємо» item «Вітамін D збільшує м’язи й силу» (Yu 2026, Jayawardena 2026);
- source cards now show a published correction in Ukrainian (`SourceCard`, `sourceStatus: 'corrected'` + `correction`) instead of «Статус публікації ще не перевірено.» for Zhang 2019, Sanders 2010 (correction text not yet read — said so), Morton 2018, Mah 2021 and Xu 2024; Morton 2018 now lists the undeclared conflict of interest its 2020 correction added;
- new source cards: Raihan 2026 (creatine kidney), Yao & Niu 2026 (creatine, middle-aged and older; marked `mixed` / `context_only`, because its sit-to-stand result differs from the CLM-000069 wording — left for the reviewer), Ahad 2026 (caffeine, children), Batool 2026 (collagen skin), Gibbons 2026 and Rezaei 2026 (rehydration drinks), Sun 2026 (beta-alanine); the «Джерела (N)» counters changed accordingly.

`visitor-v58-file-hashes.json`: only the three creatine files changed — `sources.ts` and `evidenceRecords.ts` gain SRC-000124 / EVR-000231–232, and `claims.ts` gains one uncertainty note on CLM-000003 saying its «помірна» level is handed to the reviewer (statement and level unchanged). New records carry their own approval dated 2027-01-01, not the module's original one. Protected by `tests/monthly-research-2027-01.test.mjs`.

## Proposed revision — 2027-01-01, CLM-000069 wording (owner «2 переглянь»; counts as approved once the owner merges the PR)

After the monthly check (#221) showed that Yao & Niu 2026 (sit-to-stand, g 0,50) did not fit the v1.0 wording «ефект на … рухові функції статистично не підтверджений», the owner asked to revise the wording. Both reviews were read in full text (PMC13549873, PMC13890043). CLM-000069 is now v1.1: strength gain unchanged; «для м’язової маси й рухових функцій загалом перевага не підтверджена; лише в тесті вставання зі стільця є слабкий сигнал користі з кількох малих досліджень». `shortStatement`, the confidence level («помірна», for strength) and all other Claims are unchanged. EVR-000237 now `supports_claim` (relevance `partially_direct`).

Refreshed only the `creatine` digest in both fixtures (the ten other digests verified unchanged). The section diff against #221 shows only the Yao & Niu source card (population from the full text, limitation wording, «прочитано повний текст»); the Claim text itself renders in the evidence drawer from `creatine-more-data.js` (now `?v=3`, UI `?v=5`). Protected by `tests/monthly-research-2027-01.test.mjs`.
