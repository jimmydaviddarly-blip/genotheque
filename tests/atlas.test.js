// Localisation de la protéine dans la cellule (Human Protein Atlas), lue sur de vraies fiches enregistrées.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readAtlas, litParts, PLACES, RELIABILITY } from '../src/atlas.js';

const fixture = (nom) => JSON.parse(readFileSync(new URL(`./fixtures/${nom}`, import.meta.url), 'utf8'));

test('TP53 : surtout dans le noyau, aussi dans le cytosol et des vésicules', () => {
  const a = readAtlas(fixture('hpa_tp53.json'));
  assert.deepEqual(a.main.map((p) => p.fr), ['Nucléoplasme (intérieur du noyau)']);
  assert.deepEqual(a.extra.map((p) => p.part), ['vesicules', 'cytosol']);
  assert.equal(a.reliability, 'Enhanced');
  assert.equal(a.url, 'https://www.proteinatlas.org/ENSG00000141510/subcellular');
  assert.deepEqual(litParts(a), { noyau: 'on', vesicules: 'alt', cytosol: 'alt' });
});

test("ALB : protéine libérée dans le sang, vue dans le réticulum et l'appareil de Golgi", () => {
  const a = readAtlas(fixture('hpa_alb.json'));
  assert.deepEqual(a.secreted, { en: 'Secreted to blood', fr: 'Libérée dans le sang' });
  assert.deepEqual(litParts(a), { re: 'on', golgi: 'on' });
  assert.deepEqual(a.extra, []);
});

test('les lieux propres au spermatozoïde ne vont pas sur le schéma (CAV1)', () => {
  const a = readAtlas(fixture('hpa_cav1.json'));
  assert.ok(a.extra.every((p) => p.part === 'sperme'));
  assert.deepEqual(litParts(a), { golgi: 'on' });
  assert.equal(a.cells.length, 3);
});

test('BRCA1 : les types de cellules sont classés du plus au moins abondant', () => {
  const a = readAtlas(fixture('hpa_brca1.json'));
  assert.deepEqual(a.cells, ['Fallopian tube cells', 'Oocytes']);
  assert.ok(a.extra.some((p) => p.part === 'cil'));
});

test('un lieu inconnu garde son nom anglais, une fiche vide ou inattendue ne donne rien', () => {
  const a = readAtlas({ 'Subcellular main location': ['New place'], Ensembl: 'pas un identifiant' });
  assert.deepEqual(a.main, [{ en: 'New place', fr: 'New place', part: null }]);
  assert.equal(a.url, null);
  assert.equal(readAtlas(null), null);
  assert.equal(readAtlas({ 'Subcellular main location': null }), null);
  assert.equal(readAtlas('<html>'), null);
});

test('chaque lieu a un nom français et une partie connue du schéma', () => {
  const parts = new Set(['noyau', 'enveloppe', 'nucleole', 'cytosol', 'vesicules', 'mito', 're', 'golgi', 'membrane', 'squelette', 'centrosome', 'cil', 'sperme', null]);
  for (const [en, [fr, part]] of Object.entries(PLACES)) {
    assert.ok(fr && fr !== en || ['Endosomes', 'Lysosomes', 'Microtubules', 'Centrosome', 'Acrosome', 'Annulus'].includes(en), en);
    assert.ok(parts.has(part), `${en} -> ${part}`);
  }
  assert.deepEqual(Object.keys(RELIABILITY), ['Enhanced', 'Supported', 'Approved', 'Uncertain']);
});
