// cBioPortal : mutations d'un gène dans les tumeurs du TCGA (réponse réelle pour BRAF, champs utiles seulement).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readMutations, profileIds, TCGA, TCGA_TOTAL } from '../src/tcga.js';

const braf = JSON.parse(readFileSync(new URL('./fixtures/cbio_braf.json', import.meta.url), 'utf8'));

test('TCGA : 32 cancers, effectifs séquencés', () => {
  assert.equal(TCGA.length, 32);
  assert.equal(new Set(TCGA.map((s) => s[0])).size, 32);
  assert.equal(TCGA_TOTAL, 10443);
  assert.ok(profileIds().every((p) => /^[a-z]+_tcga_pan_can_atlas_2018_mutations$/.test(p)));
});

test('BRAF : thyroïde et mélanome en tête, chaque tumeur comptée une fois', () => {
  const r = readMutations(braf);
  assert.equal(r.mutated, 744);
  assert.deepEqual(r.studies.slice(0, 2).map((s) => s.code), ['thca', 'skcm']);
  assert.ok(Math.abs(r.studies[0].pct - 58.6) < 0.1);
  assert.ok(r.studies.every((s, i) => s.n > 0 && s.n <= s.seq && (i === 0 || r.studies[i - 1].pct >= s.pct)));
  assert.equal(r.top[0].change, 'V600E');
  assert.ok(r.top[0].share > 60 && r.top[0].share < 75);
});

test('TCGA : réponses inattendues', () => {
  assert.equal(readMutations({ error: 'x' }), null);
  const r = readMutations([{ studyId: 'autre_etude', sampleId: 'A' }, { studyId: 'brca_tcga_pan_can_atlas_2018', sampleId: 'B', proteinChange: '<img>' }]);
  assert.equal(r.mutated, 1);
  assert.deepEqual(r.top, []);
});
