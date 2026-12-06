// Fiche d'un médicament : lecture de la réponse d'Open Targets (données ChEMBL) et recherche des marques
// françaises par leur nom. Fonctions pures, testées dans tests/drugs.test.js.

import { drugKey } from './drugkey.js';

// Phases d'Open Targets, de la plus avancée à la moins avancée.
export const STAGES = ['APPROVAL', 'PHASE_4', 'PREAPPROVAL', 'PHASE_3', 'PHASE_2_3', 'PHASE_2', 'PHASE_1_2', 'PHASE_1', 'EARLY_PHASE_1', 'IND'];
export const stageRank = (s) => { const i = STAGES.indexOf(s); return i < 0 ? STAGES.length : i; };

export const DRUG_TYPE = {
  'Small molecule': 'petite molécule',
  Antibody: 'anticorps',
  'Antibody drug conjugate': 'anticorps couplé à un médicament',
  Protein: 'protéine',
  Enzyme: 'enzyme',
  Oligonucleotide: 'oligonucléotide (court brin d\'ADN ou d\'ARN)',
  Oligosaccharide: 'oligosaccharide (sucre)',
  Gene: 'thérapie génique',
  Cell: 'thérapie cellulaire',
  Unknown: 'type inconnu',
};

// Ce que le médicament fait à sa cible (types d'action de ChEMBL).
export const ACTION = {
  INHIBITOR: 'inhibe',
  ANTAGONIST: 'bloque (antagoniste)',
  'ALLOSTERIC ANTAGONIST': 'bloque (antagoniste)',
  AGONIST: 'active (agoniste)',
  'PARTIAL AGONIST': 'active en partie (agoniste partiel)',
  'INVERSE AGONIST': 'agoniste inverse',
  BLOCKER: 'bloque',
  OPENER: 'ouvre',
  ACTIVATOR: 'active',
  MODULATOR: 'module',
  'POSITIVE ALLOSTERIC MODULATOR': 'renforce (modulateur positif)',
  'NEGATIVE ALLOSTERIC MODULATOR': 'freine (modulateur négatif)',
  'POSITIVE MODULATOR': 'renforce',
  'NEGATIVE MODULATOR': 'freine',
  'BINDING AGENT': 'se fixe sur',
  'CROSS-LINKING AGENT': 'se lie à',
  DEGRADER: 'fait détruire',
  'DISRUPTING AGENT': 'perturbe',
  'RELEASING AGENT': 'fait libérer',
  STABILISER: 'stabilise',
  SUBSTRATE: 'sert de substrat à',
  'ANTISENSE INHIBITOR': 'bloque l\'ARN de (antisens)',
  'RNAI INHIBITOR': 'éteint l\'ARN de (ARN interférent)',
  'EXOGENOUS PROTEIN': 'remplace',
  'EXOGENOUS GENE': 'apporte une copie de',
  'VACCINE ANTIGEN': 'fait reconnaître (vaccin)',
  'HYDROLYTIC ENZYME': 'dégrade',
  'PROTEOLYTIC ENZYME': 'découpe',
  'SEQUESTERING AGENT': 'capte',
  'CHELATING AGENT': 'capte',
};

const str = (v) => (typeof v === 'string' ? v : '');
const CHEMBL = /^CHEMBL\d+$/;

// Réponse GraphQL { data: { drug } } -> fiche, ou null si le médicament est inconnu.
export function readDrug(json) {
  const d = json?.data?.drug;
  if (!d || !CHEMBL.test(str(d.id)) || !str(d.name)) return null;
  const labels = (list) => (Array.isArray(list) ? list.map((x) => str(x?.label)).filter(Boolean) : []);
  // Autres noms : les noms de code (« CGP-57148B ») et les doublons passent après les vrais noms.
  const seen = new Set([d.name.toUpperCase()]);
  const names = [...labels(d.tradeNames), ...labels(d.synonyms)]
    .filter((n) => n.length <= 40 && !/ component of /i.test(n) && !seen.has(n.toUpperCase()) && seen.add(n.toUpperCase()));
  const isCode = (n) => /\d/.test(n) || n.includes(',');
  const synonyms = [...names.filter((n) => !isCode(n)), ...names.filter(isCode)];
  const mechanisms = (d.mechanismsOfAction?.rows || []).map((m) => ({
    text: str(m?.mechanismOfAction),
    action: str(m?.actionType),
    targets: (m?.targets || []).filter((x) => /^ENSG\d{11}$/.test(str(x?.id)) && str(x?.approvedSymbol)).map((x) => ({ id: x.id, symbol: x.approvedSymbol })),
  })).filter((m) => m.text);
  const best = new Map();
  for (const r of d.indications?.rows || []) {
    const id = str(r?.disease?.id);
    if (!/^[A-Za-z]+_\d+$/.test(id)) continue;
    const row = { id, name: str(r.disease.name), stage: str(r.maxClinicalStage) };
    if (!best.has(id) || stageRank(row.stage) < stageRank(best.get(id).stage)) best.set(id, row);
  }
  const indications = [...best.values()].sort((a, b) => stageRank(a.stage) - stageRank(b.stage) || a.name.localeCompare(b.name));
  const warnings = (d.drugWarnings || []).map((w) => ({
    type: str(w?.warningType), toxicity: str(w?.toxicityClass), country: str(w?.country), year: Number.isInteger(w?.year) ? w.year : null,
  })).filter((w) => w.type);
  const parent = d.parentMolecule && CHEMBL.test(str(d.parentMolecule.id)) ? { id: d.parentMolecule.id, name: str(d.parentMolecule.name) } : null;
  return { id: d.id, name: d.name, type: str(d.drugType), stage: str(d.maximumClinicalStage), synonyms, parent, mechanisms, indications, warnings };
}

// Résultats de la recherche d'Open Targets -> [{ id, name }], sans les sels d'une molécule déjà présente
// (« IMATINIB MESYLATE » après « IMATINIB »).
export function readDrugSearch(json, max = 4) {
  const hits = json?.data?.search?.hits;
  const out = [];
  const keys = new Set();
  for (const h of Array.isArray(hits) ? hits : []) {
    if (!CHEMBL.test(str(h?.id)) || !str(h?.name)) continue;
    const key = drugKey(h.name);
    if (keys.has(key)) continue;
    keys.add(key);
    out.push({ id: h.id, name: h.name });
    if (out.length >= max) break;
  }
  return out;
}

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();

// Marques vendues en France dont le nom commence par ce que l'on tape (« glive » -> GLIVEC, substance IMATINIB).
// bdpm : { subs: { substance: [[marque, CIS], …] } }. Une marque partagée par plusieurs substances (associations)
// n'apparaît que sur son nom exact ; une seule marque par substance (« Doliprane » plutôt que ses déclinaisons).
export function matchBrands(bdpm, q, max = 4) {
  const n = norm(q);
  if (n.length < 3) return [];
  const found = [];
  const keysOf = new Map();
  for (const [key, list] of Object.entries(bdpm?.subs || {})) {
    for (const [brand, cis] of list) {
      const b = norm(brand);
      keysOf.set(b, (keysOf.get(b) || 0) + 1);
      if (b === n || b.startsWith(`${n} `) || (n.length >= 4 && b.startsWith(n))) found.push({ brand, key, cis, exact: b === n, b });
    }
  }
  // Les associations (une marque, plusieurs substances) ne sortent que si on tape leur nom exact.
  const kept = found.filter((f) => f.exact || keysOf.get(f.b) === 1);
  found.length = 0;
  found.push(...kept);
  // Le nom exact d'abord, puis le plus court ; ensuite une seule marque par substance et par nom.
  found.sort((a, b) => b.exact - a.exact || a.brand.length - b.brand.length || a.brand.localeCompare(b.brand));
  const out = [];
  const seen = new Set();
  for (const f of found) {
    if (seen.has(f.key) || seen.has(norm(f.brand))) continue;
    seen.add(f.key);
    seen.add(norm(f.brand));
    out.push({ brand: f.brand, key: f.key, cis: f.cis });
    if (out.length >= max) break;
  }
  return out;
}
