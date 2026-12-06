// Données embarquées (public/data) : une régénération qui tournerait mal se voit ici avant la publication.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (p) => JSON.parse(readFileSync(new URL(`../public/data/${p}`, import.meta.url), 'utf8'));
const date = /^\d{4}-\d{2}-\d{2}$/;

test('le dictionnaire de gènes est complet', () => {
  const d = lire('dictionnaire.json');
  assert.ok(d.length >= 30000, `${d.length} gènes`);
  const brca1 = d.find((e) => e[0] === 'BRCA1');
  assert.ok(brca1 && /BRCA1/i.test(brca1[1]));
  assert.ok(d.every((e) => Array.isArray(e) && typeof e[0] === 'string' && e[0] && typeof e[1] === 'string'));
});

test('les chiffres clés et les versions des données sont présents', () => {
  const c = lire('chiffres.json');
  assert.ok(c.genes >= 30000 && c.rares >= 10000 && c.symptoms >= 10000 && c.clingen >= 3000 && c.drugs >= 1500, JSON.stringify(c));
  for (const k of ['orphanet', 'hpoFr', 'clingen', 'cpic', 'clinpgx', 'civic', 'bdpm', 'ema']) assert.match(c.versions[k], date, `version ${k}`);
});

test('la base des médicaments a sa date et des marques', () => {
  const b = lire('bdpm.json');
  assert.match(b.date, date);
  assert.ok(Object.keys(b.subs).length >= 1500);
  const [marque, cis] = Object.values(b.subs)[0][0];
  assert.equal(typeof marque, 'string');
  assert.ok(Number.isInteger(cis));
});

test('avis de la HAS et autorisations européennes', () => {
  const h = lire('has.json');
  assert.match(h.date, date);
  assert.ok(Object.keys(h.subs).length >= 800);
  assert.ok(Object.values(h.subs).every((e) => e.length === 7 && date.test(e[0]) && /^(Important|Modéré|Faible|Insuffisant)/.test(e[2])));
  const e = lire('ema.json');
  assert.match(e.date, date);
  assert.ok(Object.keys(e.subs).length >= 600);
  assert.ok(Object.values(e.subs).every((m) => m.length === 5 && /^[a-z0-9-]+$/.test(m[3])));
});

test('ClinGen, CPIC et Orphanet contiennent ce qu\'on attend', () => {
  const cg = lire('clingen.json');
  assert.match(cg.date, date);
  assert.ok(cg.entries.length >= 3000 && cg.entries.every((e) => e.length === 5));
  assert.ok(Array.isArray(cg.byGene.BRCA1) || Array.isArray(cg.byGene.CFTR));
  assert.ok(lire('cpic.json').genes.CYP2D6.length > 5);
  assert.ok(Object.keys(lire('orpha/fiches.json')).length >= 10000);
  assert.ok(lire('orpha/index.json').length >= 30);
  assert.equal(lire('familles/index.json').length, 12);
});

test('les symptômes sont traduits', () => {
  assert.ok(Object.keys(lire('hpo_fr.json')).length >= 10000);
});

test('ClinPGx : gènes et variants rs', () => {
  const g = lire('clinpgx_genes.json');
  const r = lire('clinpgx_rs.json');
  assert.match(g.date, date);
  assert.ok(Object.keys(g.genes).length >= 30 && g.genes.CYP2D6?.length > 5);
  assert.ok(Object.keys(r.rs).length >= 1000);
  assert.ok(Object.values(r.rs).flat().every((e) => e.length === 6 && /^\d+$/.test(e[0]) && /^(1A|1B|2A|2B|3)$/.test(e[2])));
});

test('CIViC : gènes et variants rs', () => {
  const g = lire('civic_genes.json');
  const r = lire('civic_rs.json');
  assert.match(g.date, date);
  assert.ok(Object.keys(g.genes).length >= 200 && g.genes.BRAF?.length > 20);
  assert.ok(Object.keys(r.rs).length >= 100);
  assert.ok(Object.values(g.genes).flat().every((e) => e.length === 11 && Number.isInteger(e[0]) && /^[ABC]$/.test(e[3])));
});
