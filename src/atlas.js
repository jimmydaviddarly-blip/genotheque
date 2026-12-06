// Où se trouve la protéine dans la cellule, d'après les images de l'Atlas des protéines humaines
// (Human Protein Atlas, CC BY-SA 4.0). Fonctions pures, testées dans tests/atlas.test.js.

// Chaque lieu de l'Atlas a son nom français et la partie du schéma qu'il allume (null : pas sur le schéma).
export const PLACES = {
  'Nucleoplasm': ['Nucléoplasme (intérieur du noyau)', 'noyau'],
  'Nuclear membrane': ['Enveloppe du noyau', 'enveloppe'],
  'Nucleoli': ['Nucléoles', 'nucleole'],
  'Nucleoli fibrillar center': ['Centre fibrillaire des nucléoles', 'nucleole'],
  'Nucleoli rim': ['Bord des nucléoles', 'nucleole'],
  'Nuclear speckles': ['Mouchetures du noyau (speckles)', 'noyau'],
  'Nuclear bodies': ['Corps nucléaires', 'noyau'],
  'Kinetochore': ['Kinétochores', 'noyau'],
  'Mitotic chromosome': ['Chromosomes en division', 'noyau'],
  'Cytosol': ['Cytosol (liquide de la cellule)', 'cytosol'],
  'Cytoplasmic bodies': ['Corps cytoplasmiques', 'cytosol'],
  'Rods & Rings': ['Bâtonnets et anneaux', 'cytosol'],
  'Aggresome': ['Agrésome', 'cytosol'],
  'Lipid droplets': ['Gouttelettes de graisse', 'vesicules'],
  'Mitochondria': ['Mitochondries', 'mito'],
  'Endoplasmic reticulum': ['Réticulum endoplasmique', 're'],
  'Golgi apparatus': ['Appareil de Golgi', 'golgi'],
  'Vesicles': ['Vésicules', 'vesicules'],
  'Endosomes': ['Endosomes', 'vesicules'],
  'Lysosomes': ['Lysosomes', 'vesicules'],
  'Peroxisomes': ['Peroxysomes', 'vesicules'],
  'Plasma membrane': ['Membrane de la cellule', 'membrane'],
  'Cell Junctions': ['Jonctions entre cellules', 'membrane'],
  'Focal adhesion sites': ["Points d'ancrage de la cellule", 'membrane'],
  'Intermediate filaments': ['Filaments intermédiaires', 'squelette'],
  'Actin filaments': ["Filaments d'actine", 'squelette'],
  'Microtubules': ['Microtubules', 'squelette'],
  'Microtubule ends': ['Extrémités des microtubules', 'squelette'],
  'Cytokinetic bridge': ['Pont de division', null],
  'Midbody': ['Corps intermédiaire (division)', null],
  'Midbody ring': ['Anneau du corps intermédiaire (division)', null],
  'Cleavage furrow': ['Sillon de division', null],
  'Mitotic spindle': ['Fuseau de division', 'centrosome'],
  'Centrosome': ['Centrosome', 'centrosome'],
  'Centriolar satellite': ['Satellites du centriole', 'centrosome'],
  'Basal body': ['Base du cil', 'cil'],
  'Primary cilium': ['Cil primaire', 'cil'],
  'Primary cilium tip': ['Pointe du cil primaire', 'cil'],
  'Primary cilium transition zone': ['Zone de transition du cil', 'cil'],
  // Lieux propres au spermatozoïde : listés à part, sans schéma.
  'Acrosome': ['Acrosome', 'sperme'],
  'Annulus': ['Annulus', 'sperme'],
  'Calyx': ['Calice', 'sperme'],
  'Connecting piece': ['Pièce de connexion', 'sperme'],
  'End piece': ['Pièce terminale', 'sperme'],
  'Equatorial segment': ['Segment équatorial', 'sperme'],
  'Flagellar centriole': ['Centriole du flagelle', 'sperme'],
  'Mid piece': ['Pièce intermédiaire', 'sperme'],
  'Perinuclear theca': ['Thèque périnucléaire', 'sperme'],
  'Principal piece': ['Pièce principale', 'sperme'],
};

// Fiabilité de l'image, telle que l'Atlas la classe (de la plus forte à la plus faible).
export const RELIABILITY = {
  Enhanced: ['Très sûre', 'good', 'confirmée par une méthode indépendante (autre anticorps, gène éteint ou marqué)'],
  Supported: ['Sûre', 'good', 'en accord avec la littérature ou les bases de référence'],
  Approved: ['Probable', 'mixed', 'vue au microscope, sans confirmation extérieure'],
  Uncertain: ['Incertaine', 'none', 'en désaccord avec ce qui est connu ou peu nette'],
};

export const SECRETED = {
  'Secreted to blood': 'Libérée dans le sang',
  'Secreted in brain': 'Libérée dans le cerveau',
  'Secreted to digestive system': 'Libérée dans le tube digestif',
  'Secreted in male reproductive system': "Libérée dans l'appareil reproducteur masculin",
  'Secreted in female reproductive system': "Libérée dans l'appareil reproducteur féminin",
  'Secreted to extracellular matrix': 'Libérée autour des cellules (matrice)',
  'Secreted in other tissues': "Libérée dans d'autres tissus",
  'Locally secreted': 'Libérée sur place',
};

const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x) : []);

// Fiche JSON de l'Atlas -> { main, extra, reliability, secreted, cells, url } ou null si aucune image.
// main et extra : [{ en, fr, part }] ; secreted : { en, fr } ; cells : types de cellules où la protéine abonde (noms anglais).
export function readAtlas(json) {
  if (!json || typeof json !== 'object') return null;
  const place = (en) => {
    const [fr, part] = PLACES[en] || [en, null];
    return { en, fr, part };
  };
  const main = list(json['Subcellular main location']).map(place);
  const extra = list(json['Subcellular additional location']).filter((x) => !main.some((m) => m.en === x)).map(place);
  const ens = typeof json.Ensembl === 'string' && /^ENSG[0-9]{11}$/.test(json.Ensembl) ? json.Ensembl : null;
  const intensity = json['Protein cell type specific Intensity'];
  const cells = intensity && typeof intensity === 'object'
    ? Object.entries(intensity).filter(([, v]) => Number.isFinite(Number(v))).sort((a, b) => Number(b[1]) - Number(a[1])).map(([k]) => k).slice(0, 5)
    : [];
  const sec = json['Secretome location'];
  const secreted = SECRETED[sec] ? { en: sec, fr: SECRETED[sec] } : null;
  if (!main.length && !extra.length && !secreted) return null;
  return {
    main, extra, cells, secreted,
    reliability: RELIABILITY[json['Reliability (IF)']] ? json['Reliability (IF)'] : null,
    url: ens ? `https://www.proteinatlas.org/${ens}/subcellular` : null,
  };
}

// Parties du schéma à allumer : 'on' pour le lieu principal, 'alt' pour un lieu secondaire.
export function litParts(atlas) {
  const lit = {};
  for (const p of atlas?.extra || []) if (p.part && p.part !== 'sperme') lit[p.part] = 'alt';
  for (const p of atlas?.main || []) if (p.part && p.part !== 'sperme') lit[p.part] = 'on';
  return lit;
}
