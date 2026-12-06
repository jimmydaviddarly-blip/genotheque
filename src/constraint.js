// Tolérance d'un gène aux variations, d'après gnomAD v4 (« constraint ») : combien de variants d'un type on
// observe chez des centaines de milliers de personnes, comparé à ce qu'on attendrait si le gène n'avait
// aucune importance. Fonctions pures, testées dans tests/constraint.test.js sur de vraies réponses.

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// Réponse GraphQL de gnomAD -> { lof, mis, pli, flags } ou null quand gnomAD n'a pas de mesure
// (gènes mitochondriaux, gènes trop courts…).
export function readConstraint(json) {
  const c = json?.data?.gene?.gnomad_constraint;
  if (!c || typeof c !== 'object') return null;
  const part = (k) => ({
    obs: num(c[`obs_${k}`]), exp: num(c[`exp_${k}`]), oe: num(c[`oe_${k}`]),
    lower: num(c[`oe_${k}_lower`]), upper: num(c[`oe_${k}_upper`]),
  });
  const lof = part('lof');
  if (lof.oe === null || lof.upper === null) return null;
  return {
    lof,
    mis: { ...part('mis'), z: num(c.mis_z) },
    pli: num(c.pLI),
    flags: Array.isArray(c.flags) ? c.flags.filter((f) => typeof f === 'string') : [],
  };
}

// Niveau de tolérance à la perte d'une copie, d'après la borne haute du rapport observé / attendu
// (le « LOEUF »). gnomAD v4 propose 0,6 comme seuil des gènes contraints.
// Renvoie [libellé, ton] ; le ton sert seulement à la couleur de l'étiquette.
export function lofLevel(upper) {
  if (upper === null || upper === undefined) return null;
  if (upper < 0.35) return ['Très peu tolérant', 'bad'];
  if (upper < 0.6) return ['Peu tolérant', 'risk'];
  if (upper < 1) return ['Moyennement tolérant', 'mixed'];
  return ['Tolérant', 'good'];
}
