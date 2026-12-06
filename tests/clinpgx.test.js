// Annotations cliniques de ClinPGx (ex-PharmGKB), lues sur de vraies lignes du fichier public.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateRawSync, deflateRawSync } from 'node:zlib';
import { readClinPgx, unzipEntry, PGX_LEVEL, PGX_CATEGORY } from '../src/clinpgx.js';

const tsv = readFileSync(new URL('./fixtures/clinpgx_extrait.tsv', import.meta.url), 'utf8');
const d = readClinPgx(tsv);

test('fiche gène : seulement les niveaux 1 et 2, les plus forts d\'abord', () => {
  assert.deepEqual(Object.keys(d.genes).sort(), ['CYP2C19', 'HLA-B']);
  const [id, variant, level, cats, drugs] = d.genes['HLA-B'][0];
  assert.match(id, /^\d+$/);
  assert.equal(variant, 'HLA-B*15:02');
  assert.equal(level, '1A');
  assert.deepEqual(cats, ['Toxicity']);
  assert.ok(drugs.length >= 1);
  assert.ok(d.genes.CYP2C19.every((e) => /^(1A|1B|2A|2B)$/.test(e[2])));
  assert.ok(d.genes.CYP2C19.some((e) => e[4].includes('clopidogrel')));
});

test('fiche variant : le niveau 3 est gardé pour un rs, jamais le niveau 4', () => {
  assert.equal(d.rs.rs4244285.length, 7);
  assert.ok(d.rs.rs4244285.every((e) => e[2] === '3'));
  assert.equal(d.rs.rs1800497, undefined); // niveau 4
  assert.equal(d.genes.ANKK1, undefined);
});

test('un fichier qui change de forme est refusé', () => {
  assert.equal(readClinPgx('a\tb\n1\t2'), null);
  assert.deepEqual(readClinPgx(tsv.split('\n')[0]), { genes: {}, rs: {} });
});

test('chaque niveau et chaque catégorie gardés ont un libellé', () => {
  for (const list of [...Object.values(d.genes), ...Object.values(d.rs)]) {
    for (const [, , level, cats] of list) {
      assert.ok(PGX_LEVEL[level], level);
      for (const c of cats) assert.ok(PGX_CATEGORY[c], c);
    }
  }
});

// Archive zip minimale, écrite à la main : un fichier compressé (« deflate »).
function zip(name, content) {
  const data = deflateRawSync(Buffer.from(content));
  const n = Buffer.from(name);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18); local.writeUInt32LE(content.length, 22); local.writeUInt16LE(n.length, 26);
  const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20); central.writeUInt32LE(content.length, 24); central.writeUInt16LE(n.length, 28);
  central.writeUInt32LE(0, 42);
  const start = 30 + n.length + data.length;
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
  end.writeUInt32LE(46 + n.length, 12); end.writeUInt32LE(start, 16);
  return Buffer.concat([local, n, data, central, n, end]);
}

test('lecture d\'un fichier dans une archive zip', () => {
  const z = zip('clinical_annotations.tsv', 'bonjour\tClinPGx');
  assert.equal(unzipEntry(z, 'clinical_annotations.tsv', inflateRawSync).toString(), 'bonjour\tClinPGx');
  assert.equal(unzipEntry(z, 'absent.tsv', inflateRawSync), null);
  assert.equal(unzipEntry(Buffer.from('pas une archive'), 'x', inflateRawSync), null);
});
