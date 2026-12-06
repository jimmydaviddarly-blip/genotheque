// Annotations cliniques de ClinPGx (ex-PharmGKB, CC BY-SA 4.0) : un variant ou un groupe d'allèles d'un gène,
// un médicament, un type d'effet et un niveau de preuve. Lecture du fichier public (tools/build_data.mjs)
// et libellés de l'appli. Fonctions pures, testées dans tests/clinpgx.test.js.

// Niveaux de preuve de ClinPGx, du plus fort au plus faible : [libellé, ton, explication].
export const PGX_LEVEL = {
  '1A': ['Preuve forte, recommandation', 'info', 'variant cité dans une recommandation officielle ou une notice, preuves répétées'],
  '1B': ['Preuve forte', 'info', 'association retrouvée dans plusieurs études solides'],
  '2A': ['Preuve modérée, gène clé', 'mixed', 'association répétée, sur un gène important pour ce médicament'],
  '2B': ['Preuve modérée', 'mixed', 'association répétée, avec des résultats parfois discordants'],
  3: ['Preuve faible', 'none', 'une seule étude, ou des études qui ne concordent pas'],
};

export const PGX_CATEGORY = {
  Efficacy: 'efficacité',
  Toxicity: 'effets indésirables',
  Dosage: 'dose',
  'Metabolism/PK': 'devenir du médicament dans le corps',
  PD: 'action du médicament',
  Other: 'autre effet',
};

const STRONG = /^(1A|1B|2A|2B)$/;
const split = (s) => (s || '').split(';').map((x) => x.trim()).filter(Boolean);

// Fichier clinical_annotations.tsv -> { genes, rs } : pour chaque gène (niveaux 1 et 2) et chaque variant rs
// (niveaux 1 à 3, jamais le niveau 4), la liste de ses annotations, de la plus forte à la plus faible :
// [id, variant, niveau, catégories, médicaments, maladies ou effets]. Null si le fichier a changé de forme.
export function readClinPgx(tsv) {
  const lines = String(tsv).split(/\r?\n/);
  const head = lines[0].split('\t');
  const col = (name) => head.indexOf(name);
  const c = { id: col('Clinical Annotation ID'), v: col('Variant/Haplotypes'), g: col('Gene'), l: col('Level of Evidence'),
    cat: col('Phenotype Category'), d: col('Drug(s)'), p: col('Phenotype(s)') };
  if (Object.values(c).some((i) => i < 0)) return null;
  const order = ['1A', '1B', '2A', '2B', '3'];
  const rows = [];
  for (const line of lines.slice(1)) {
    const f = line.split('\t');
    const id = f[c.id];
    const level = f[c.l];
    const variant = (f[c.v] || '').trim();
    if (!/^\d+$/.test(id) || !(STRONG.test(level) || (level === '3' && /^rs\d+$/.test(variant)))) continue;
    rows.push([id, variant, split(f[c.g]), level, split(f[c.cat]), split(f[c.d]), split(f[c.p])]);
  }
  rows.sort((a, b) => order.indexOf(a[3]) - order.indexOf(b[3]) || a[5][0]?.localeCompare(b[5][0] || '') || 0);
  const genes = {};
  const rs = {};
  for (const [id, variant, gs, level, cats, drugs, phenos] of rows) {
    const e = [id, variant, level, cats, drugs, phenos];
    if (STRONG.test(level)) for (const g of gs) (genes[g] ||= []).push(e);
    if (/^rs\d+$/.test(variant)) (rs[variant] ||= []).push(e);
  }
  return { genes, rs };
}

// Lecture d'un fichier dans une archive zip (méthode « stored » ou « deflate »), sans dépendance.
export function unzipEntry(buf, name, inflateRaw) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) return null;
  let p = buf.readUInt32LE(eocd + 16);
  const count = buf.readUInt16LE(eocd + 10);
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extra = buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const file = buf.toString('utf8', p + 46, p + 46 + nameLen);
    if (file === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + size);
      return method === 0 ? data : inflateRaw(data);
    }
    p += 46 + nameLen + extra;
  }
  return null;
}
