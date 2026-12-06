// Fiche médicament : réponses réelles d'Open Targets enregistrées, et recherche des marques françaises.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readDrug, readDrugSearch, matchBrands, stageRank, DRUG_TYPE } from '../src/drugs.js';

const fixture = (nom) => JSON.parse(readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8'));

test('imatinib : identité, cibles, maladies autorisées d\'abord', () => {
  const d = readDrug(fixture('ot_drug_CHEMBL941.json'));
  assert.equal(d.name, 'IMATINIB');
  assert.ok(DRUG_TYPE[d.type]);
  assert.equal(d.stage, 'APPROVAL');
  assert.ok(d.synonyms.includes('GLIVEC'));
  assert.ok(d.mechanisms.some((m) => m.targets.some((x) => x.symbol === 'ABL1')));
  assert.equal(d.indications[0].stage, 'APPROVAL');
  assert.ok(d.indications.some((i) => i.name === 'chronic myeloid leukemia'));
  for (let i = 1; i < d.indications.length; i++) assert.ok(stageRank(d.indications[i - 1].stage) <= stageRank(d.indications[i].stage));
  assert.equal(new Set(d.indications.map((i) => i.id)).size, d.indications.length);
});

test('un sel renvoie vers sa molécule mère', () => {
  assert.deepEqual(readDrug(fixture('ot_drug_CHEMBL1642.json')).parent, { id: 'CHEMBL941', name: 'IMATINIB' });
});

test('paracétamol : avertissements gardés, noms de composants écartés', () => {
  const d = readDrug(fixture('ot_drug_CHEMBL112.json'));
  assert.ok(d.warnings.some((w) => w.type === 'Black Box Warning'));
  assert.ok(d.synonyms.every((n) => !/component of/i.test(n) && n.length <= 40));
});

test('réponse vide ou inattendue', () => {
  assert.equal(readDrug({ data: { drug: null } }), null);
  assert.equal(readDrug({ data: { drug: { id: 'x', name: 'y' } } }), null);
  assert.deepEqual(readDrugSearch(null), []);
});

test('recherche : les sels d\'une molécule déjà trouvée sont écartés', () => {
  const r = readDrugSearch(fixture('ot_search_imatinib.json'));
  assert.equal(r[0].id, 'CHEMBL941');
  assert.ok(!r.some((x) => x.name === 'IMATINIB MESYLATE'));
});

test('marques françaises : début du nom, une seule par substance', () => {
  const bdpm = { subs: {
    PARACETAMOL: [['DOLIPRANE', 1], ['DOLIPRANETABS', 2], ['DAFALGAN', 3]],
    IMATINIB: [['GLIVEC', 4], ['IMATINIB ACCORD', 5]],
  } };
  assert.deepEqual(matchBrands(bdpm, 'doliprane'), [{ brand: 'DOLIPRANE', key: 'PARACETAMOL', cis: 1 }]);
  assert.deepEqual(matchBrands(bdpm, 'Glive').map((x) => x.key), ['IMATINIB']);
  assert.deepEqual(matchBrands(bdpm, 'gl'), []);
  assert.deepEqual(matchBrands(bdpm, 'xyz'), []);
  const combo = { subs: { PARACETAMOL: [['PARACETAMOL EG', 6], ['PARACETAMOL/CODEINE VIATRIS', 7]], CODEINE: [['PARACETAMOL/CODEINE VIATRIS', 7]] } };
  assert.deepEqual(matchBrands(combo, 'paracetamol').map((x) => x.brand), ['PARACETAMOL EG']);
});
