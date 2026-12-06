// Preuves cliniques de CIViC (Clinical Interpretation of Variants in Cancer, université Washington, domaine
// public CC0) : un variant ou une combinaison de variants, un cancer, éventuellement un traitement, un effet et
// un niveau de preuve. Lecture des fichiers publics (tools/build_data.mjs) et libellés de l'appli.
// Fonctions pures, testées dans tests/civic.test.js.

// Niveaux gardés, du plus fort au plus faible : [libellé, ton, explication]. Les niveaux D (laboratoire)
// et E (déduction) ne sont pas repris.
export const CIVIC_LEVEL = {
  A: ['Validé', 'info', 'preuve reconnue, reprise dans les recommandations ou par les agences'],
  B: ['Essai clinique', 'mixed', 'résultats d\'un essai ou d\'une étude sur des patients'],
  C: ['Cas rapportés', 'none', 'un ou quelques patients décrits dans un article'],
};

export const CIVIC_TYPE = {
  Predictive: 'réponse au traitement',
  Diagnostic: 'diagnostic',
  Prognostic: 'évolution (pronostic)',
  Predisposing: 'prédisposition héréditaire',
};

export const CIVIC_EFFECT = {
  'Sensitivity/Response': 'sensibilité au traitement',
  'Reduced Sensitivity': 'sensibilité réduite au traitement',
  Resistance: 'résistance au traitement',
  'Adverse Response': 'effet indésirable du traitement',
  Positive: 'aide à poser le diagnostic',
  Negative: 'aide à écarter ce diagnostic',
  'Better Outcome': 'évolution plus favorable',
  'Poor Outcome': 'évolution moins favorable',
  Predisposition: 'prédispose à ce cancer',
  Protectiveness: 'protège de ce cancer',
};

export const CIVIC_ORIGIN = { Somatic: 'S', 'Rare Germline': 'G', 'Common Germline': 'G' };

const LEVELS = ['A', 'B', 'C'];

function table(tsv) {
  const lines = String(tsv).split(/\r?\n/).filter(Boolean);
  const head = lines[0].split('\t');
  return { col: (name) => head.indexOf(name), rows: lines.slice(1).map((l) => l.split('\t')) };
}

// Fichiers ClinicalEvidenceSummaries, MolecularProfileSummaries et VariantSummaries -> { genes, rs } :
// pour chaque gène et chaque numéro rs, ses preuves de niveau A à C, de la plus forte à la plus faible :
// [id, profil, type, niveau, confirme (1 ou 0), effet, cancer, traitements, liaison, origine, note].
// Null si un fichier a changé de forme.
export function readCivic(evidenceTsv, profilesTsv, variantsTsv) {
  const ev = table(evidenceTsv);
  const mp = table(profilesTsv);
  const va = table(variantsTsv);
  const c = {
    mp: ev.col('molecular_profile'), mpId: ev.col('molecular_profile_id'), dis: ev.col('disease'), th: ev.col('therapies'),
    inter: ev.col('therapy_interaction_type'), type: ev.col('evidence_type'), dir: ev.col('evidence_direction'),
    level: ev.col('evidence_level'), sig: ev.col('significance'), status: ev.col('evidence_status'), id: ev.col('evidence_id'),
    origin: ev.col('variant_origin'), rating: ev.col('rating'),
  };
  const m = { id: mp.col('molecular_profile_id'), vars: mp.col('variant_ids') };
  const v = { id: va.col('variant_id'), gene: va.col('gene'), feature: va.col('feature_name'), aliases: va.col('variant_aliases'),
    p5: va.col('5_prime_partner'), p3: va.col('3_prime_partner') };
  if ([...Object.values(c), ...Object.values(m), ...Object.values(v)].some((i) => i < 0)) return null;

  // Variant -> gènes (deux pour une fusion) et numéros rs.
  const symbol = /^[A-Z0-9][A-Za-z0-9-]*$/;
  const varGenes = new Map();
  const varRs = new Map();
  for (const f of va.rows) {
    const genes = [f[v.gene], f[v.p5], f[v.p3]].filter((g) => g && symbol.test(g));
    if (!genes.length && symbol.test(f[v.feature] || '')) genes.push(f[v.feature]);
    varGenes.set(f[v.id], [...new Set(genes)]);
    varRs.set(f[v.id], [...new Set((f[v.aliases] || '').match(/\bRS\d+\b/gi) || [])].map((r) => r.toLowerCase()));
  }
  // Profil moléculaire -> ses variants.
  const profileVars = new Map(mp.rows.map((f) => [f[m.id], (f[m.vars] || '').split(',').map((x) => x.trim()).filter(Boolean)]));

  const rows = [];
  for (const f of ev.rows) {
    const level = f[c.level];
    const type = f[c.type];
    const sig = f[c.sig];
    if (f[c.status] !== 'accepted' || !LEVELS.includes(level) || !CIVIC_TYPE[type] || !CIVIC_EFFECT[sig] || !/^\d+$/.test(f[c.id])) continue;
    const dir = f[c.dir] === 'Supports' ? 1 : f[c.dir] === 'Does Not Support' ? 0 : -1;
    if (dir < 0) continue;
    const therapies = (f[c.th] || '').split(',').map((x) => x.trim()).filter(Boolean);
    const rating = Number(f[c.rating]) || 0;
    const e = [Number(f[c.id]), f[c.mp], type, level, dir, sig, f[c.dis] || '', therapies, therapies.length > 1 ? f[c.inter] || '' : '', CIVIC_ORIGIN[f[c.origin]] || '', rating];
    rows.push({ e, vars: profileVars.get(f[c.mpId]) || [] });
  }
  // Niveau, puis preuves qui confirment avant celles qui ne confirment pas, puis note des curateurs.
  rows.sort((a, b) => LEVELS.indexOf(a.e[3]) - LEVELS.indexOf(b.e[3]) || b.e[4] - a.e[4] || b.e[10] - a.e[10] || a.e[0] - b.e[0]);
  const genes = {};
  const rs = {};
  for (const { e, vars } of rows) {
    const gs = new Set(vars.flatMap((id) => varGenes.get(id) || []));
    const rr = new Set(vars.flatMap((id) => varRs.get(id) || []));
    for (const g of gs) (genes[g] ||= []).push(e);
    for (const r of rr) (rs[r] ||= []).push(e);
  }
  return { genes, rs };
}

// Nombre de preuves par type, dans l'ordre de CIVIC_TYPE : [[type, n], …] sans les types absents.
export function civicCounts(list) {
  const n = {};
  for (const e of list || []) n[e[2]] = (n[e[2]] || 0) + 1;
  return Object.keys(CIVIC_TYPE).filter((k) => n[k]).map((k) => [k, n[k]]);
}

// « Encorafenib + Cetuximab », « Erlotinib ou Gefitinib », « A puis B ».
export function therapyText(therapies, interaction, t = (s) => s) {
  const sep = interaction === 'Substitutes' ? ` ${t('ou')} ` : interaction === 'Sequential' ? ` ${t('puis')} ` : ' + ';
  return therapies.join(sep);
}
