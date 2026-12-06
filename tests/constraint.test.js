// Tolérance d'un gène aux variations (gnomAD v4), lue sur de vraies réponses enregistrées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readConstraint, lofLevel } from '../src/constraint.js';

const fixture = (nom) => JSON.parse(readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8'));

test('les mesures de BRCA1 sont lues', () => {
  const c = readConstraint(fixture('gnomad_constraint_brca1.json'));
  assert.equal(c.lof.obs, 140);
  assert.ok(Math.abs(c.lof.exp - 173.66) < 0.01);
  assert.ok(c.lof.lower < c.lof.oe && c.lof.oe < c.lof.upper);
  assert.ok(c.mis.z > 1 && c.mis.z < 2);
  assert.deepEqual(c.flags, []);
});

test('un gène très contraint (SCN1A) et un gène tolérant à la perte (BRCA1) sont distingués', () => {
  const scn1a = readConstraint(fixture('gnomad_constraint_scn1a.json'));
  const brca1 = readConstraint(fixture('gnomad_constraint_brca1.json'));
  assert.deepEqual(lofLevel(scn1a.lof.upper), ['Très peu tolérant', 'bad']);
  assert.deepEqual(lofLevel(brca1.lof.upper), ['Moyennement tolérant', 'mixed']);
});

test('les avertissements de gnomAD sont gardés (TTN)', () => {
  const c = readConstraint(fixture('gnomad_constraint_ttn.json'));
  assert.deepEqual(c.flags, ['outlier_syn']);
  assert.deepEqual(lofLevel(c.lof.upper), ['Peu tolérant', 'risk']);
});

test('un gène sans mesure ne donne rien (MT-CO1, réponse vide ou inattendue)', () => {
  assert.equal(readConstraint(fixture('gnomad_constraint_mtco1.json')), null);
  assert.equal(readConstraint(null), null);
  assert.equal(readConstraint({ errors: [{ message: 'x' }] }), null);
  assert.equal(readConstraint({ data: { gene: { gnomad_constraint: { oe_lof: 'a' } } } }), null);
});

test('les seuils de tolérance', () => {
  assert.equal(lofLevel(0.2)[0], 'Très peu tolérant');
  assert.equal(lofLevel(0.35)[0], 'Peu tolérant');
  assert.equal(lofLevel(0.6)[0], 'Moyennement tolérant');
  assert.equal(lofLevel(1)[0], 'Tolérant');
  assert.equal(lofLevel(null), null);
});
