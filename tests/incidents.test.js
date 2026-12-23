// Pastille d'incident : quel site est nommé, et quelles erreurs comptent comme une panne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
// i18n.js lit la langue de la page au chargement : on lui donne une page vide.
globalThis.document ??= { documentElement: {} };
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { serviceName, isOutage } = await import('../src/incidents.js');

test('nom du site appelé', () => {
  assert.equal(serviceName('https://www.cbioportal.org/api/mutations/fetch'), 'cBioPortal');
  assert.equal(serviceName('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'), 'NCBI');
  assert.equal(serviceName('https://www.ebi.ac.uk/QuickGO/services/annotation'), 'QuickGO');
  assert.equal(serviceName('https://www.ebi.ac.uk/gwas/rest/api/v2/associations'), 'GWAS Catalog');
  assert.equal(serviceName('https://alphafold.ebi.ac.uk/api/prediction/P15056'), 'AlphaFold');
  assert.equal(serviceName('https://fr.wikipedia.org/api/rest_v1/page/summary/BRAF'), 'Wikipédia');
  assert.equal(serviceName('pas une adresse'), '');
});

test('seules les pannes comptent', () => {
  assert.equal(isOutage(new TypeError('Failed to fetch')), true);
  assert.equal(isOutage(Object.assign(new Error('abandon'), { name: 'AbortError' })), true);
  assert.equal(isOutage(new Error('HTTP 503')), true);
  assert.equal(isOutage(new Error('HTTP 502')), true);
  assert.equal(isOutage(new Error('HTTP 404')), false);
  assert.equal(isOutage(new Error('HTTP 400')), false);
  assert.equal(isOutage(new SyntaxError('JSON')), false);
  assert.equal(isOutage(null), false);
});
