// Avis de la Haute Autorité de santé (fichiers de la base de données publique des médicaments) et autorisations
// européennes (Agence européenne des médicaments, EMA). Lecture des fichiers bruts, utilisée par
// tools/build_data.mjs, et libellés de l'appli. Fonctions pures, testées dans tests/treatments.test.js.

import { substanceKey } from './drugkey.js';

// ---------- HAS : service médical rendu (SMR) et amélioration du service médical rendu (ASMR) ----------

const SMR_OK = /^(Important|Modéré|Faible|Insuffisant)( conditionnel)?$/;

// Lignes « CIS, dossier CT, motif, date AAAAMMJJ, valeur, libellé » d'un fichier SMR ou ASMR.
function rows(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const f = line.split('\t');
    if (f.length < 5 || !/^\d{8}$/.test(f[0]) || !/^\d{8}$/.test(f[3])) continue;
    out.push({ cis: f[0], ct: f[1], motif: f[2].replace(/\s*\(CT\)$/, '').trim(), date: f[3], value: f[4].trim() });
  }
  return out;
}

// « V dans l'attente de données » compte comme V ; un commentaire sans chiffrage ne donne pas de niveau.
const asmrLevel = (v) => v.match(/^(I{1,3}|IV|V)\b/)?.[1] || '';

// brands : marque -> liste de ses CIS. Rend, pour chaque marque, le dernier avis chiffré :
// [date AAAA-MM-JJ, motif, SMR, ASMR ('' si l'avis n'en donne pas), page HAS (numéro p_…) ou '', nombre d'avis].
export function readHas(smrText, asmrText, linksText, brands) {
  const links = new Map();
  for (const line of linksText.split(/\r?\n/)) {
    const m = line.match(/^(CT-\d+)\t\s*https:\/\/www\.has-sante\.fr\/jcms\/(p_\d+|c_\d+)/);
    if (m) links.set(m[1], m[2]);
  }
  const smr = new Map();
  for (const r of rows(smrText)) if (SMR_OK.test(r.value)) (smr.get(r.cis) || smr.set(r.cis, []).get(r.cis)).push(r);
  const asmr = new Map();
  for (const r of rows(asmrText)) asmr.set(`${r.cis}|${r.ct}`, asmrLevel(r.value));
  const out = {};
  for (const [brand, cisList] of brands) {
    const all = cisList.flatMap((c) => smr.get(String(c)) || []);
    if (!all.length) continue;
    const last = all.reduce((a, b) => (b.date > a.date ? b : a));
    const d = last.date;
    out[brand] = [`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, last.motif, last.value, asmr.get(`${last.cis}|${last.ct}`) || '',
      links.get(last.ct) || '', new Set(all.map((r) => r.ct)).size];
  }
  return out;
}

export const SMR_LABEL = {
  Important: 'service médical rendu important',
  Modéré: 'service médical rendu modéré',
  Faible: 'service médical rendu faible',
  Insuffisant: 'service médical rendu insuffisant (pas de remboursement)',
};
export const ASMR_LABEL = {
  I: 'progrès majeur (ASMR I)',
  II: 'progrès important (ASMR II)',
  III: 'progrès modéré (ASMR III)',
  IV: 'progrès mineur (ASMR IV)',
  V: 'pas de progrès par rapport aux traitements existants (ASMR V)',
};

// ---------- EMA : médicaments autorisés dans l'Union européenne ----------

const euDate = (s) => (/^\d{2}\/\d{2}\/\d{4}$/.test(s || '') ? s.slice(6) : '');

// Rapport « medicines » de l'EMA (JSON) -> { clé de substance : [nom, année, drapeaux, adresse EPAR, autres] }.
// Drapeaux : O orphelin, C autorisation conditionnelle, E circonstances exceptionnelles, A thérapie innovante.
// Le médicament de référence est le plus ancien qui ne soit ni générique ni biosimilaire ; « autres » compte
// les autres médicaments autorisés de la même substance (génériques, biosimilaires, doublons).
export function readEma(json) {
  const list = Array.isArray(json?.data) ? json.data : [];
  const bySub = new Map();
  for (const m of list) {
    if (m?.category !== 'Human' || m.medicine_status !== 'Authorised' || typeof m.active_substance !== 'string') continue;
    if (m.active_substance.includes(';')) continue; // associations : pas de rapprochement fiable
    const key = substanceKey(m.international_non_proprietary_name_common_name || m.active_substance);
    const slug = String(m.medicine_url || '').match(/^https:\/\/www\.ema\.europa\.eu\/en\/medicines\/human\/EPAR\/([a-z0-9-]+)$/)?.[1];
    if (!key || !slug) continue;
    (bySub.get(key) || bySub.set(key, []).get(key)).push(m);
    m._slug = slug;
  }
  const out = {};
  for (const [key, ms] of bySub) {
    const year = (m) => euDate(m.marketing_authorisation_date) || '9999';
    const copy = (m) => m.generic === 'Yes' || m.biosimilar === 'Yes';
    const ref = [...ms].sort((a, b) => copy(a) - copy(b) || year(a).localeCompare(year(b)))[0];
    const flags = (ms.some((m) => m.orphan_medicine === 'Yes') ? 'O' : '') + (ref.conditional_approval === 'Yes' ? 'C' : '')
      + (ref.exceptional_circumstances === 'Yes' ? 'E' : '') + (ref.advanced_therapy === 'Yes' ? 'A' : '');
    out[key] = [ref.name_of_medicine, euDate(ref.marketing_authorisation_date), flags, ref._slug, ms.length - 1];
  }
  return out;
}

export const EMA_FLAGS = {
  O: 'médicament orphelin',
  C: 'autorisation conditionnelle',
  E: 'circonstances exceptionnelles',
  A: 'thérapie innovante',
};
