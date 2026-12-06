// Mutations d'un gène dans les tumeurs du TCGA (PanCancer Atlas, 32 cancers, 10 443 tumeurs séquencées),
// lues en direct sur cBioPortal. Fonctions pures, testées dans tests/tcga.test.js.

// [code de l'étude, nom français, nom anglais, tumeurs séquencées]. Les études PanCancer Atlas sont figées
// depuis 2018 : les effectifs viennent des listes « _sequenced » de cBioPortal (relevées le 2026-12-06).
export const TCGA = [
  ['laml', 'Leucémie aiguë myéloïde', 'Acute myeloid leukaemia', 200],
  ['acc', 'Corticosurrénale', 'Adrenal cortex', 91],
  ['blca', 'Vessie', 'Bladder', 410],
  ['lgg', 'Gliome de bas grade (cerveau)', 'Lower grade glioma (brain)', 514],
  ['brca', 'Sein', 'Breast', 1066],
  ['cesc', 'Col de l\'utérus', 'Cervix', 291],
  ['chol', 'Voies biliaires', 'Bile ducts', 36],
  ['coadread', 'Côlon et rectum', 'Colon and rectum', 534],
  ['dlbc', 'Lymphome B diffus à grandes cellules', 'Diffuse large B-cell lymphoma', 41],
  ['esca', 'Œsophage', 'Oesophagus', 182],
  ['gbm', 'Glioblastome (cerveau)', 'Glioblastoma (brain)', 397],
  ['hnsc', 'Tête et cou', 'Head and neck', 515],
  ['kich', 'Rein (chromophobe)', 'Kidney (chromophobe)', 65],
  ['kirc', 'Rein (à cellules claires)', 'Kidney (clear cell)', 402],
  ['kirp', 'Rein (papillaire)', 'Kidney (papillary)', 276],
  ['lihc', 'Foie', 'Liver', 366],
  ['luad', 'Poumon (adénocarcinome)', 'Lung (adenocarcinoma)', 566],
  ['lusc', 'Poumon (épidermoïde)', 'Lung (squamous cell)', 484],
  ['meso', 'Mésothéliome', 'Mesothelioma', 86],
  ['ov', 'Ovaire', 'Ovary', 523],
  ['paad', 'Pancréas', 'Pancreas', 179],
  ['pcpg', 'Phéochromocytome et paragangliome', 'Pheochromocytoma and paraganglioma', 178],
  ['prad', 'Prostate', 'Prostate', 494],
  ['sarc', 'Sarcome', 'Sarcoma', 255],
  ['skcm', 'Mélanome de la peau', 'Skin melanoma', 440],
  ['stad', 'Estomac', 'Stomach', 436],
  ['tgct', 'Testicule', 'Testis', 149],
  ['thym', 'Thymome', 'Thymoma', 123],
  ['thca', 'Thyroïde', 'Thyroid', 490],
  ['ucs', 'Carcinosarcome de l\'utérus', 'Uterine carcinosarcoma', 57],
  ['ucec', 'Endomètre', 'Endometrium', 517],
  ['uvm', 'Mélanome de l\'œil', 'Uveal melanoma', 80],
];

export const SUFFIX = '_tcga_pan_can_atlas_2018';
export const profileIds = () => TCGA.map(([code]) => `${code}${SUFFIX}_mutations`);
export const TCGA_TOTAL = TCGA.reduce((n, s) => n + s[3], 0);

// Réponse de /api/mutations/fetch -> { mutated, total, studies: [{ code, fr, en, n, seq, pct }] triées par part
// décroissante (sans les cancers à zéro), top: [{ change, n, share }] } : chaque tumeur ne compte qu'une fois,
// par cancer et par mutation. Null si la réponse n'est pas une liste.
export function readMutations(list, maxTop = 5) {
  if (!Array.isArray(list)) return null;
  const byStudy = new Map();
  const byChange = new Map();
  const all = new Set();
  for (const m of list) {
    const code = typeof m?.studyId === 'string' && m.studyId.endsWith(SUFFIX) ? m.studyId.slice(0, -SUFFIX.length) : '';
    const sample = typeof m?.sampleId === 'string' ? `${code}:${m.sampleId}` : '';
    if (!code || !sample) continue;
    all.add(sample);
    if (!byStudy.has(code)) byStudy.set(code, new Set());
    byStudy.get(code).add(sample);
    const change = typeof m.proteinChange === 'string' && /^[A-Za-z0-9*_.>-]{1,30}$/.test(m.proteinChange) ? m.proteinChange : '';
    if (change) {
      if (!byChange.has(change)) byChange.set(change, new Set());
      byChange.get(change).add(sample);
    }
  }
  const studies = TCGA.filter(([code]) => byStudy.has(code)).map(([code, fr, en, seq]) => {
    const n = Math.min(byStudy.get(code).size, seq);
    return { code, fr, en, n, seq, pct: (100 * n) / seq };
  }).sort((a, b) => b.pct - a.pct || b.n - a.n);
  const mutated = all.size;
  const top = [...byChange].map(([change, s]) => ({ change, n: s.size, share: mutated ? (100 * s.size) / mutated : 0 }))
    .sort((a, b) => b.n - a.n || a.change.localeCompare(b.change)).slice(0, maxTop);
  return { mutated, total: TCGA_TOTAL, studies, top };
}
