// Pannes des bases consultées. Quand un site ne répond pas (réseau, délai dépassé, erreur du serveur),
// une pastille d'alerte apparaît en bas à droite. Un toucher ouvre le message ; une fois fermé, il est lu
// et la pastille s'en va. Un service déjà signalé ne revient pas avant la prochaine ouverture de l'appli.

import { t } from './i18n.js';

// Nom affiché pour chaque site appelé par l'appli.
const SERVICES = [
  ['mygene.info', 'MyGene.info'],
  ['myvariant.info', 'MyVariant.info'],
  ['opentargets.org', 'Open Targets'],
  ['gnomad.broadinstitute.org', 'gnomAD'],
  ['wikidata.org', 'Wikidata'],
  ['wikipedia.org', 'Wikipédia'],
  ['nlm.nih.gov', 'NCBI'],
  ['uniprot.org', 'UniProt'],
  ['alphafold.ebi.ac.uk', 'AlphaFold'],
  ['ebi.ac.uk/QuickGO', 'QuickGO'],
  ['ebi.ac.uk/gwas', 'GWAS Catalog'],
  ['ebi.ac.uk', 'EMBL-EBI'],
  ['clinicaltrials.gov', 'ClinicalTrials.gov'],
  ['ontology.jax.org', 'HPO'],
  ['variantvalidator.org', 'VariantValidator'],
  ['string-db.org', 'STRING'],
  ['reactome.org', 'Reactome'],
  ['gtexportal.org', 'GTEx'],
  ['proteinatlas.org', 'Human Protein Atlas'],
  ['cbioportal.org', 'cBioPortal'],
  ['fda.gov', 'openFDA'],
  ['ensembl.org', 'Ensembl'],
];

export function serviceName(url) {
  let u;
  try { u = new URL(url); } catch { return ''; }
  const host = u.hostname;
  const hit = SERVICES.find(([key]) => {
    const [h, path] = key.split(/\/(.*)/);
    return (host === h || host.endsWith(`.${h}`)) && (!path || u.pathname.startsWith(`/${path}`));
  });
  return hit ? hit[1] : host;
}

// Une réponse 404 ou 400 dit « rien à cet endroit » : le site marche. Seules comptent les pannes.
export function isOutage(err) {
  if (!err) return false;
  if (err.name === 'AbortError' || err.name === 'TypeError') return true;
  const m = /^HTTP (\d{3})$/.exec(err.message || '');
  return !!m && (Number(m[1]) >= 500 || m[1] === '408');
}

const READ_KEY = 'genotheque-pannes-lues';
const open = new Set();

function readSet() {
  try { return new Set(JSON.parse(sessionStorage.getItem(READ_KEY) || '[]')); } catch { return new Set(); }
}

export function reportOutage(url, err) {
  if (!isOutage(err)) return;
  // Hors connexion, ce n'est pas le site qui est en panne.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const name = serviceName(url);
  if (!name || open.has(name) || readSet().has(name)) return;
  open.add(name);
  paint();
}

function markRead() {
  const read = readSet();
  open.forEach((n) => read.add(n));
  try { sessionStorage.setItem(READ_KEY, JSON.stringify([...read])); } catch { /* stockage refusé : tant pis */ }
  open.clear();
}

const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>';

let root = null;

function message() {
  const list = [...open];
  const names = list.join(', ');
  const title = list.length > 1
    ? t('Sites en panne : {names}', { names })
    : t('{name} est en panne', { name: names });
  return `<p class="incident-title">${ICON}<strong>${esc(title)}</strong></p>
    <p>${esc(t('Ce site ne répond pas en ce moment, ses informations sont donc indisponibles. Les cartes qui en dépendent sont masquées ou incomplètes. Réessayez plus tard : rien n\'est perdu.'))}</p>
    <button type="button" class="incident-ok">${esc(t('J\'ai compris'))}</button>`;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function close() {
  markRead();
  root?.remove();
  root = null;
}

function paint() {
  if (typeof document === 'undefined') return;
  if (!root) {
    root = document.createElement('div');
    root.className = 'incident';
    root.innerHTML = `<button type="button" class="incident-btn" aria-expanded="false">${ICON}</button>
      <div class="incident-pop" role="dialog" hidden></div>`;
    document.body.append(root);
    const btn = root.querySelector('.incident-btn');
    const pop = root.querySelector('.incident-pop');
    btn.addEventListener('click', () => {
      pop.hidden = !pop.hidden;
      btn.setAttribute('aria-expanded', String(!pop.hidden));
      if (!pop.hidden) pop.querySelector('.incident-ok')?.focus();
    });
    pop.addEventListener('click', (e) => { if (e.target.closest('.incident-ok')) close(); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) close(); });
  }
  const btn = root.querySelector('.incident-btn');
  btn.setAttribute('aria-label', t('Incident : un site ne répond pas. Toucher pour lire.'));
  root.querySelector('.incident-pop').innerHTML = message();
}

// Après un changement de langue, le message suit.
if (typeof window !== 'undefined') window.addEventListener('langchange', () => { if (root) paint(); });
