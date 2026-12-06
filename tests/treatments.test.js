// Avis de la HAS et autorisations européennes (EMA), lus sur de vrais extraits des fichiers publics.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readHas, readEma, SMR_LABEL, ASMR_LABEL } from '../src/treatments.js';
import { substanceKey } from '../src/drugkey.js';

const fixture = (nom) => JSON.parse(readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8'));
const has = fixture('has_extrait.json');
const ema = readEma(fixture('ema_extrait.json'));

test('HAS : le dernier avis chiffré de chaque marque, avec sa page', () => {
  const smrCis = (re) => has.smr.split('\n').filter((l) => re.test(l)).map((l) => l.split('\t')[0]);
  const brands = new Map([['HERCEPTIN', has.cis], ['INCONNUE', ['00000000']]]);
  const out = readHas(has.smr, has.asmr, has.links, brands);
  assert.equal(out.INCONNUE, undefined);
  const [date, motif, smr, asmr, page, n] = out.HERCEPTIN;
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
  // Aucun avis plus récent dans l'extrait.
  const dates = has.smr.split('\n').map((l) => l.split('\t')[3]);
  assert.equal(date.replace(/-/g, ''), dates.sort().at(-1));
  assert.ok(SMR_LABEL[smr.split(' ')[0]], smr);
  assert.ok(asmr === '' || ASMR_LABEL[asmr], asmr);
  assert.match(page, /^[pc]_\d+$/);
  assert.ok(n > 1 && !/\(CT\)/.test(motif));
  assert.ok(smrCis(/./).length > 0);
});

test('HAS : un commentaire sans niveau ne compte pas, « V dans l\'attente de données » compte comme V', () => {
  const smr = '60000001\tCT-1\tInscription (CT)\t20240101\tImportant\tx\n60000001\tCT-2\tInscription (CT)\t20250101\tCommentaires\ty';
  const asmr = "60000001\tCT-1\tInscription (CT)\t20240101\tV dans l'attente de données\tz";
  const out = readHas(smr, asmr, 'CT-1\thttps://www.has-sante.fr/jcms/p_123', new Map([['X', ['60000001']]]));
  assert.deepEqual(out.X, ['2024-01-01', 'Inscription', 'Important', 'V', 'p_123', 1]);
});

test('EMA : le médicament de référence, ni générique ni biosimilaire', () => {
  assert.deepEqual(ema[substanceKey('TRASTUZUMAB')].slice(0, 4), ['Herceptin', '2000', '', 'herceptin']);
  assert.ok(ema[substanceKey('TRASTUZUMAB')][4] >= 5); // biosimilaires
  assert.equal(ema[substanceKey('IMATINIB MESYLATE')][0], 'Glivec');
});

test('EMA : un conjugué ne se confond pas avec la substance seule, les drapeaux sont lus', () => {
  assert.equal(ema[substanceKey('TRASTUZUMAB DERUXTECAN')][0], 'Enhertu');
  assert.match(ema[substanceKey('TRASTUZUMAB DERUXTECAN')][2], /C/);
  assert.match(ema[substanceKey('NUSINERSEN')][2], /O/);
  assert.equal(ema[substanceKey('ONASEMNOGENE ABEPARVOVEC')][2].includes('A'), true);
});

test('EMA : associations, retraits et réponses inattendues sont écartés', () => {
  assert.equal(ema[substanceKey('BUDESONIDE')], undefined);
  assert.deepEqual(readEma(null), {});
  assert.deepEqual(readEma({ data: [{ category: 'Human', medicine_status: 'Authorised', active_substance: 'x', medicine_url: 'javascript:alert(1)' }] }), {});
});

test('clé de substance : sels et noms américains', () => {
  assert.equal(substanceKey('imatinib mesilate'), substanceKey('IMATINIB MESYLATE'));
  assert.equal(substanceKey('ACETAMINOPHEN'), substanceKey('paracetamol'));
  assert.notEqual(substanceKey('TRASTUZUMAB'), substanceKey('TRASTUZUMAB EMTANSINE'));
});
