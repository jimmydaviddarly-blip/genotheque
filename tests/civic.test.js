// CIViC : lecture des fichiers publics (extraits réels dans tests/fixtures/civic_*.tsv).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readCivic, civicCounts, therapyText, CIVIC_LEVEL, CIVIC_EFFECT, CIVIC_TYPE } from '../src/civic.js';

const lire = (nom) => readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8');
const data = readCivic(lire('civic_evidence.tsv'), lire('civic_profiles.tsv'), lire('civic_variants.tsv'));

test('CIViC : niveaux A à C seulement, du plus fort au plus faible', () => {
  const all = Object.values(data.genes).flat();
  assert.ok(all.every((e) => CIVIC_LEVEL[e[3]] && CIVIC_TYPE[e[2]] && CIVIC_EFFECT[e[5]]));
  assert.ok(!all.some((e) => e[0] === 86 || e[0] === 232), 'les preuves de niveau D sont écartées');
  const order = data.genes.ABL1.map((e) => e[3]);
  assert.deepEqual(order, [...order].sort());
  // À niveau égal, une preuve qui confirme passe avant une preuve qui ne confirme pas.
  assert.equal(data.genes.ABL1[0][4], 1);
});

test('CIViC : une fusion compte pour ses deux gènes, une combinaison pour son gène', () => {
  assert.deepEqual(data.genes.BCR.map((e) => e[0]), data.genes.ABL1.map((e) => e[0]));
  assert.ok(data.genes.ABL1.some((e) => e[0] === 259 && e[7][0] === 'Imatinib' && e[9] === 'S'));
  assert.ok(data.genes.EGFR.some((e) => e[1] === 'EGFR Amplification AND EGFR EGFRVIII'));
});

test('CIViC : numéros rs tirés des alias, origine héréditaire', () => {
  assert.ok(data.rs.rs113488022.every((e) => e[1] === 'BRAF V600E'));
  assert.equal(data.rs.rs113488022.find((e) => e[0] === 82)[4], 0);
  assert.ok(data.rs.rs398122670.every((e) => e[2] === 'Predisposing' && e[9] === 'G'));
  assert.equal(data.rs.rs113488022.length + data.rs.rs398122670.length, 5);
});

test('CIViC : décompte par type, traitements reliés, fichier changé', () => {
  assert.deepEqual(civicCounts(data.genes.BRAF), [['Diagnostic', 2], ['Prognostic', 1]]);
  assert.equal(therapyText(['Encorafenib', 'Cetuximab'], 'Combination'), 'Encorafenib + Cetuximab');
  assert.equal(therapyText(['Erlotinib', 'Gefitinib'], 'Substitutes'), 'Erlotinib ou Gefitinib');
  assert.equal(readCivic('a\tb\n1\t2', lire('civic_profiles.tsv'), lire('civic_variants.tsv')), null);
});
