# Historique des versions · Changelog

Les numéros suivent le principe `majeur.mineur.correctif` : un changement qui ajoute une fonction fait monter le mineur, une simple correction le correctif. Chaque version est une « release » GitHub avec son étiquette (`v0.4.0`) : on peut revenir à n'importe laquelle.

*Versions follow `major.minor.patch`. Each version is a GitHub release with its own tag, so any of them can be restored.*

## 0.14.0 · 2026-12-23

### Nouveau
- **Signal de panne.** Quand une base consultée ne répond pas (site arrêté, délai dépassé, erreur du serveur), une pastille d'alerte ambre apparaît en bas à droite, sur toutes les pages. Un toucher ouvre le message : « cBioPortal est en panne », ce que cela change pour les cartes, et qu'il suffit de réessayer plus tard. Après « J'ai compris », la pastille disparaît et ce site n'est plus signalé jusqu'à la prochaine ouverture de l'appli. Un « rien trouvé » d'une base n'est pas compté comme une panne, une coupure de connexion non plus.

*English: an amber incident badge appears when a source site is down; tap to read, "Got it" dismisses it.*

## 0.13.0 · 2026-12-23

### Nouveau
- **Sommaire de la fiche gène** : sous le titre, une ligne de pastilles (Protéine, Activité, Variants, Maladies, Cancers, Médicaments, Aller plus loin) mène directement à la partie voulue. Elle défile sur téléphone et passe sur plusieurs lignes sur ordinateur. Une pastille disparaît quand toutes ses cartes sont vides pour ce gène.

### Plus rapide
- **Les cartes se chargent quand elles approchent de l'écran.** À l'ouverture de la fiche BRAF, 8 appels aux bases au lieu de 25 ; les cartes du bas partent pendant qu'on lit le haut. Un saut par le sommaire garde la carte visée en haut de l'écran même si les cartes au-dessus se remplissent pendant le saut.

*English: a contents bar on gene pages, and cards that load as they come into view (8 requests at opening instead of 25).*

## 0.12.0 · 2026-12-06

### Nouveau
- **Mutations dans les tumeurs (cBioPortal, données TCGA PanCancer Atlas).** Sur la fiche d'un gène, la part des tumeurs qui portent une mutation de ce gène dans 32 types de cancer (10 443 tumeurs séquencées), en barres, puis les mutations les plus vues en part des tumeurs mutées. Une mutation que CIViC relie à un numéro rs mène à la fiche du variant (BRAF V600E vers rs113488022). Un rappel dit que ces mutations sont apparues dans la tumeur et ne disent rien d'un risque héréditaire. Lu en direct.
- **Preuves cliniques dans les cancers (CIViC, domaine public CC0).** Sur la fiche d'un gène, « Variants étudiés dans les cancers » ; sur la fiche d'un variant, « Ce variant dans les cancers ». Chaque preuve donne le variant, le cancer, le traitement éventuel, l'effet (sensibilité ou résistance au traitement, aide au diagnostic, évolution, prédisposition), l'origine (dans la tumeur ou héritée) et le niveau (validé, essai clinique, cas rapportés), avec un lien vers la preuve. Les niveaux laboratoire et déduction ne sont pas repris. Données embarquées, mises à jour avec les autres.
- 31 bases citées ; 98 tests automatiques.

*English: tumour mutation frequencies across 32 cancers (cBioPortal, TCGA) and clinical evidence on cancer variants (CIViC) on gene and variant pages.*

## 0.11.0 · 2026-12-06

### Nouveau
- **Fiche médicament.** Chaque médicament a désormais sa propre fiche : type (petite molécule, anticorps…), étape la plus avancée, autres noms, marques vendues en France avec le dernier avis de la HAS et l'autorisation européenne, gènes ciblés et ce qu'il leur fait (inhibe, bloque, active…), maladies traitées ou étudiées (autorisées d'abord), gènes qui changent son effet (CPIC et ClinPGx), alertes des agences (encadrés d'avertissement, retraits) et liens vers la base publique des médicaments, l'EMA, Open Targets, ChEMBL, DailyMed et ClinPGx. Pour un sel (« bosutinib monohydrate »), la fiche nomme la molécule active.
- **Recherche de médicaments** : la recherche trouve un médicament par sa molécule (`imatinib`, `olaparib`) ou par une marque vendue en France (`Glivec`, `Doliprane`) et ouvre sa fiche. Un générique (« Paracetamol EG ») s'affiche sous le nom tapé. Le groupe passe en tête quand le nom est exact, et n'apparaît pas pour un gène ou une maladie.
- Dans les listes de médicaments des fiches gène et maladie, le nom mène à la fiche médicament au lieu d'Open Targets.
- 90 tests automatiques.

### Corrigé
- Le lien « lire l'avis » de la HAS n'apparaissait jamais depuis la 0.9.0.

*English: a page for each medicine (targets, diseases, French brands, HAS and EMA, genes that change its effect, agency warnings), and search by molecule or French brand name.*

## 0.10.0 · 2026-12-06

### Nouveau
- **Associations publiées entre gènes et médicaments (ClinPGx, ex-PharmGKB, CC BY-SA 4.0).** Sur la fiche d'un gène, la carte « Gène et effet des médicaments » ajoute aux recommandations du CPIC les associations de preuve forte ou modérée (niveaux 1A à 2B) : médicament, variants ou allèles en cause, type d'effet (efficacité, effets indésirables, dose, devenir dans le corps), maladie étudiée, lien vers l'annotation.
- **Ce variant et les médicaments** : nouvelle carte de la fiche variant, avec les associations publiées qui citent ce numéro rs (niveaux 1A à 3). Quand les preuves les plus solides portent sur des groupes d'allèles (par exemple CYP2C19*2), la carte renvoie vers la fiche du gène. Un rappel dit qu'une association décrit des groupes de patients, pas une personne.
- **Notices américaines qui citent ce gène (FDA, via openFDA, domaine public)** : sur la fiche d'un gène, les médicaments dont la notice américaine cite le gène dans sa section de pharmacogénomique, ses indications ou ses avertissements, avec le nombre de notices et un lien vers DailyMed.
- Les données de ClinPGx sont embarquées et mises à jour chaque mois avec les autres (fichier public du 5 juillet 2025, le dernier publié). La liste de la FDA est lue en direct.
- 29 bases citées ; 84 tests automatiques.

### Écarté
- **Guide to Pharmacology (IUPHAR)** : ses services et ses fichiers demandent désormais une clé personnelle.

*English: published gene-drug associations from ClinPGx (formerly PharmGKB) on gene and variant pages, and US drug labels (openFDA) that mention the gene.*

## 0.9.0 · 2026-12-06

### Nouveau
- **Tolérance aux variations** : sur la fiche d'un gène, une carte issue de **gnomAD v4** (Broad Institute) dit si le gène supporte mal ou bien qu'une de ses copies soit cassée. Un verdict en clair (de « Très peu tolérant » à « Tolérant », d'après l'indice LOEUF), puis deux jauges : variants qui cassent la protéine et variants qui changent un acide aminé, observés sur attendus, avec leur marge d'incertitude. Un rappel dit qu'une tolérance mesurée dans la population ne dit rien du risque d'une personne. Exemples : SCN1A (très peu tolérant), TP53 (peu tolérant), BRCA1 (moyennement tolérant).
- **Où se trouve la protéine** : une carte issue du **Human Protein Atlas** (CC BY-SA 4.0) montre un schéma de cellule où s'allument les lieux vus au microscope (plein pour le lieu principal, clair pour les lieux secondaires), avec leur nom en français, la fiabilité de l'image, la sécrétion éventuelle (par exemple l'albumine, libérée dans le sang) et un lien vers les images. Les lieux propres au spermatozoïde sont listés à part.
- « Aller plus loin » gagne des liens vers le Human Protein Atlas et vers **PanelApp** (Genomics England). PanelApp n'est qu'un lien : ses conditions d'utilisation réservent tous les droits et excluent l'usage diagnostique, aucune donnée n'en est reprise.
- **Médicaments : avis de la HAS et autorisation européenne.** Sous chaque médicament (fiches gène et maladie), le dernier avis de la Haute Autorité de santé sur la marque de référence qui contient la substance seule : date, motif, service médical rendu et amélioration du service médical rendu (ASMR I à V), avec un lien vers l'avis. Puis l'autorisation par l'Agence européenne des médicaments : année, médicament de référence, statut orphelin, autorisation conditionnelle ou thérapie innovante, nombre d'autres médicaments de la même substance, lien vers le rapport européen. Un rappel dit qu'un avis porte sur une indication précise, pas forcément la maladie affichée. Les avis viennent des fichiers de la base de données publique des médicaments ; les autorisations européennes du fichier public de l'EMA (reproduction autorisée en citant la source).
- Les marques françaises qui contiennent la substance seule passent devant les associations et les conjugués (pour le trastuzumab, Herceptin avant Enhertu).
- Les médicaments orphelins d'Orphadata ne sont pas repris : ce fichier n'est diffusé que sous contrat. Le statut orphelin vient de l'EMA.
- 27 bases citées ; 78 tests automatiques (les nouvelles cartes et les avis sont testés sur de vraies réponses et de vrais extraits des fichiers publics).

*English: two new gene cards, "Tolerance to variation" (gnomAD v4 constraint, LOEUF) and "Where the protein is found" (Human Protein Atlas, with a cell diagram), plus links to the Human Protein Atlas and PanelApp (link only, its terms do not allow reuse). Each medicine now shows the latest French HAS opinion (clinical benefit and ASMR rating, with a link) and its EU authorisation by the European Medicines Agency (year, orphan or conditional status, link to the EPAR).*

## 0.8.1 · 2026-11-14

### Apparence
- **Nouvelle silhouette des cancers par zone du corps** : un corps plus fin et plus naturel (épaules tombantes, bras détachés du buste, jambes séparées), avec un effet de volume (dégradé, ombre sur les bords, reflet, ombre portée) en thème clair comme en sombre. Les contours discrets des organes (poumons, foie, estomac, pancréas, gros intestin, reins, vessie) aident à situer les points. Les points sont plus fins, avec un halo ; la zone choisie grossit.
- Les points des glandes surrénales et des reins sont légèrement déplacés pour tomber à l'intérieur du corps. Les 19 zones restent cliquables, avec leur étiquette.

*English: a new, more natural and slimmer body outline for cancers by body area, with volume shading in light and dark themes and faint organ outlines to help locate each point.*

## 0.8.0 · 2026-11-14

### Nouveau
- **Recherche par notation de mutation** : on peut taper `BRCA1 c.68_69del`, `TP53:c.743G>A`, `NM_007294.4:c.68_69del`, `c.5266dupC` ou `p.Cys61Gly`, et la recherche retrouve le variant et propose sa fiche (numéro rs, gène, transcrit, protéine, effet). Avec le gène, la notation est lue sur son transcrit de référence (MANE Select, par VariantValidator). Sans le gène, plusieurs variants de ClinVar peuvent correspondre : la liste est proposée et c'est à la personne de choisir. Le numéro rs vient de ClinVar (NCBI), et d'Ensembl en secours quand ClinVar ne connaît pas la variation ; un variant valide sans numéro rs est dit tel quel.
- La recherche attend que la notation dise ce qui change (`c.68` ne déclenche rien), un message explique quoi taper si rien n'est trouvé, et ce que l'on tape n'est envoyé aux services qu'une fois la notation complète.
- **Confidentialité** : la page À propos et un rappel sous les résultats disent que la notation est envoyée à VariantValidator, à Ensembl et à la NLM, et de ne pas saisir de données personnelles.
- 60 tests automatiques (la lecture de la notation et des réponses des services est testée sur de vraies réponses enregistrées) et un test qui vérifie la syntaxe de tous les fichiers.

## 0.7.1 · 2026-11-13

### Sous le capot (aucun changement visible dans l'appli)
- **Tests automatiques** (`npm test`, 45 tests) : reconnaissance de ce que l'on tape (numéro rs, notation d'une mutation, mots généraux), regroupement des cancers par organe, fréquences des projets de populations, dictionnaire des gènes (symboles, autres noms, fautes de frappe, complétion), noms de médicaments, traductions et typographie, cohérence des données embarquées, et un contrôle d'hygiène du dépôt (aucun caractère de contrôle caché, licence cohérente, version dans le CHANGELOG, politique de sécurité du contenu). Ils tournent avant chaque publication : une erreur les arrête.
- **Mise à jour mensuelle des données** : le 2 de chaque mois, GitHub régénère les données (Orphanet, HGNC, HPO, ClinGen, CPIC, médicaments français), les vérifie par les tests et propose le changement dans une demande de fusion à relire, sans rien publier tout seul. Rien n'est proposé quand seules les dates changent. Un téléchargement qui échoue est retenté (5, 15 puis 45 secondes), et une source indisponible garde son ancien fichier sans bloquer les autres ; l'exécution le signale.
- Les règles de recherche vivent dans leur propre fichier, pour pouvoir être testées.

## 0.7.0 · 2026-11-12

### Licence
- **Le code passe de MIT à AGPL-3.0-or-later.** Toute version modifiée proposée à d'autres, par un téléchargement ou par un site en ligne, doit rester ouverte sous la même licence, avec le nom de l'auteur et un lien vers ce dépôt. Le **nom « Génothèque », le logo et l'icône sont réservés** (voir `NOTICE.md`). Les données gardent la licence de leurs producteurs (`DATA_LICENSES.md`).
- Les versions 0.3.0 à 0.6.0, publiées la veille sous licence MIT, ont été retirées de la page Releases ; les copies déjà obtenues gardent la licence MIT sous laquelle elles ont été reçues.
- Le README met en tête l'auteur et la licence ; la page À propos et le pied de la page Infos indiquent la nouvelle licence.

## 0.6.0 · 2026-11-11

### Nouveau
- **Rôle dans la cellule** : sur la fiche d'un gène, une carte issue de la **Gene Ontology** (via QuickGO, EMBL-EBI, CC BY 4.0) liste les termes les mieux documentés : dans quels processus le gène intervient, ce qu'il fait au niveau moléculaire, où il se trouve dans la cellule. Seules les preuves expérimentales ou de curation sont gardées, les termes trop généraux (« liaison à une protéine ») sont écartés, chaque terme renvoie à sa page QuickGO. Termes en anglais (pas de version française officielle). Exemples : CFTR (transport du chlorure, canal chlorure, membrane apicale), BRCA1 (réparation de cassures double brin), TP53.
- Le compteur passe à **25 bases publiques** (accueil, aperçu de partage et images).

## 0.5.0 · 2026-11-11

### Nouveau
- **Fréquence dans d'autres projets** : sur la fiche d'un variant, une carte montre la fréquence de l'allèle dans jusqu'à 21 projets de populations, classés par région : monde (1000 Genomes, HapMap, SGDP, HGDP, PopFreq du NCBI), Amérique du Nord (TOPMed, PAGE, GO-ESP), Europe (ALSPAC, TwinsUK, GoNL, GenomeDK, FINRISK, Estonie, Suède du Nord, Espagne), Asie et Moyen-Orient (Korea1K, KoVariome, ToMMo, Vietnam, Sibérie, Qatar). Les chiffres sont ceux que dbSNP publie (domaine public), sans appel supplémentaire. Des fréquences seulement, jamais de données individuelles.
- Crédits, licences et README complétés.

## 0.4.1 · 2026-11-11

### Nouveau
- **Aide pour la notation d'une mutation** : quand on tape `c.68_69del`, `p.Cys61Gly`, `chr17:43094000` ou un transcrit, la recherche explique que cette notation n'est pas encore comprise et dit quoi taper à la place. Si le nom du gène est dans la saisie (`BRCA1 c.68_69del`), elle propose sa fiche.
- **Rappel sur les fiches variant** : « Fiche publique du variant : elle décrit ce que disent les bases, et rien sur votre situation personnelle. »
- **Confidentialité** : la page À propos précise de ne pas saisir de données personnelles ni de résultats de test.

## 0.4.0 · 2026-11-11

### Nouveau
- **Cancers liés à ce gène** : sur la fiche d'un gène, une carte regroupe par organe les cancers qui lui sont associés (sein, ovaire, côlon…), avec la force du lien et la mention « forme héréditaire », sans les termes généraux comme « cancer » ou « neoplasm ». Chaque organe mène à la zone du corps de l'Explorer.
- **Recherche des mots généraux** : pour « cancer », « tumeur », « carcinome »…, les maladies passent avant les gènes, et un raccourci mène aux cancers par zone du corps.
- **Bouton Favori** visible (« ☆ Favori ») avec message de confirmation, à la place d'une étoile ambiguë.
- **Chaque onglet se souvient de sa page** : depuis une fiche ouverte dans l'Explorer, on peut passer dans Favoris puis revenir à la même fiche.
- **Version ordinateur** : onglets en rail, panneau de recherche avec fiches récentes et favoris à gauche, fiche à droite sur deux colonnes.
- **Page À propos** : créateur, contact, avertissement médical, confidentialité, crédits et versions des données, mentions légales.
- **Nouvelle icône** pour tous les systèmes (Android, iPhone, Windows, Mac, Linux), image d'aperçu pour le partage, mode clair ou sombre au choix, tuiles de l'Explorer sobres ou colorées.

### Corrigé
- L'hélice de l'accueil se déformait sur une fenêtre large.
- La vue 3D disait « pas de réponse » après une mise à jour du site : l'appli se recharge maintenant d'elle-même, une fois.
- Sécurité : liens mal formés, identifiants vérifiés avant d'entrer dans une requête, adresses externes contrôlées, politique de sécurité du contenu, cache et réglages propres à l'appli.

### Connu
- La recherche ne comprend pas encore la notation d'une mutation (`c.68_69del`) : on cherche le gène ou le numéro rs.
- Certains textes des bases sont en anglais (marqués EN).

## 0.3.0 · 2026-11-11

Première publication : fiches gène, variant et maladie à partir de 24 bases publiques, Explorer (familles de gènes, maladies rares, cancers par zone du corps), recherche avec complétion des noms de gènes, favoris, partage, français et anglais, hors ligne pour l'Explorer.

---

## English

### 0.8.0 · 2026-11-14

**New**
- **Search by mutation notation**: you can type `BRCA1 c.68_69del`, `TP53:c.743G>A`, `NM_007294.4:c.68_69del`, `c.5266dupC` or `p.Cys61Gly`, and the search finds the variant and offers its page (rs number, gene, transcript, protein, effect). With the gene, the notation is read on its reference transcript (MANE Select, through VariantValidator). Without the gene, several ClinVar variants may match: the list is offered and the person picks. The rs number comes from ClinVar (NCBI), and from Ensembl as a fallback when ClinVar does not know the variation; a valid variant with no rs number is reported as such.
- The search waits until the notation says what changes (`c.68` triggers nothing), a message explains what to type when nothing is found, and what you type is only sent to the services once the notation is complete.
- **Privacy**: the About page and a reminder under the results say the notation is sent to VariantValidator, Ensembl and the NLM, and not to enter personal data.
- 60 automated tests (notation and service responses are tested on real recorded responses) and a test that checks the syntax of every file.

### 0.7.1 · 2026-11-13

**Under the hood (nothing changes in the app)**
- **Automated tests** (`npm test`, 45 tests): what you type is recognised correctly (rs number, mutation notation, general words), cancers are grouped by organ, population-project frequencies, the gene dictionary (symbols, aliases, typos, completion), drug names, translations and typography, consistency of the embedded data, and a repository hygiene check (no hidden control characters, consistent licence, version in the CHANGELOG, content security policy). They run before every publication: a failure stops it.
- **Monthly data update**: on the 2nd of each month, GitHub regenerates the data (Orphanet, HGNC, HPO, ClinGen, CPIC, French medicines), checks it with the tests and proposes the change in a pull request to review, publishing nothing by itself. Nothing is proposed when only dates change. A failing download is retried (5, 15 then 45 seconds), and an unavailable source keeps its previous file without blocking the others; the run reports it.
- Search rules live in their own file so they can be tested.

### 0.7.0 · 2026-11-12

**Licence**
- **The code moves from MIT to AGPL-3.0-or-later.** Any modified version offered to others, by download or as an online service, must stay open under the same licence, with the author's name and a link to this repository. The **name "Génothèque", the logo and the icon are reserved** (see `NOTICE.md`). Data keeps its producers' licences (`DATA_LICENSES.md`).
- Versions 0.3.0 to 0.6.0, published the day before under the MIT licence, were removed from the Releases page; copies already obtained keep the MIT licence they were received under.
- The README now leads with the author and the licence; the About page and the Info page footer state the new licence.

### 0.6.0 · 2026-11-11

**New**
- **Role in the cell**: a gene page now has a card from the **Gene Ontology** (via QuickGO, EMBL-EBI, CC BY 4.0) listing the best-documented terms: which processes the gene takes part in, what it does at the molecular level, where it sits in the cell. Only experimental or curated evidence is kept, overly generic terms ("protein binding") are dropped, and each term links to its QuickGO page. Examples: CFTR (chloride transport, chloride channel, apical membrane), BRCA1 (double-strand break repair), TP53.
- The counter now reads **25 public databases** (home page, share preview and images).

### 0.5.0 · 2026-11-11

**New**
- **Frequency in other projects**: a variant page now has a card showing the allele frequency in up to 21 population projects, grouped by region: world (1000 Genomes, HapMap, SGDP, HGDP, NCBI PopFreq), North America (TOPMed, PAGE, GO-ESP), Europe (ALSPAC, TwinsUK, GoNL, GenomeDK, FINRISK, Estonia, Northern Sweden, Spain), Asia and Middle East (Korea1K, KoVariome, ToMMo, Vietnam, Siberia, Qatar). Figures are those published by dbSNP (public domain), with no extra request. Frequencies only, never individual-level data.
- Credits, licences and README updated.

### 0.4.1 · 2026-11-11

**New**
- **Help for mutation notation**: typing `c.68_69del`, `p.Cys61Gly`, `chr17:43094000` or a transcript now explains that this notation is not understood yet and what to type instead. If the gene name is in the input (`BRCA1 c.68_69del`), the gene page is offered.
- **Reminder on variant pages**: "Public page for this variant: it describes what the databases say, and nothing about your personal situation."
- **Privacy**: the About page says not to enter personal data or test results.

### 0.4.0 · 2026-11-11

**New**
- **Cancers linked to a gene**: a gene page now groups the associated cancers by organ (breast, ovary, colon…), with the strength of the link and a "hereditary form" note, without generic terms such as "cancer" or "neoplasm". Each organ opens its body area in Explore.
- **General search words**: for "cancer", "tumour", "carcinoma"…, diseases come before genes, with a shortcut to cancers by body area.
- **A visible Favourite button** ("☆ Favourite") with a confirmation message, replacing an ambiguous star.
- **Each tab remembers its page**: open a page in Explore, switch to Favourites, come back to the same page.
- **Computer layout**: side rail, search panel with recent pages and favourites on the left, page on the right in two columns.
- **About page**: creator, contact, medical notice, privacy, credits and data versions, legal notice.
- **New icon** for every system (Android, iPhone, Windows, Mac, Linux), share preview image, light or dark theme, subtle or colourful Explore tiles.

**Fixed**
- The home-page helix stretched on a wide window.
- The 3D view said "no response" after a site update: the app now reloads itself, once.
- Security: malformed links, identifiers checked before entering a request, external addresses checked, content security policy, app-specific cache and settings.

**Known**
- Search does not yet understand mutation notation (`c.68_69del`): search for the gene or the rs number.
- Some database texts are in English (marked EN).

### 0.3.0 · 2026-11-11

First release: gene, variant and disease pages from 24 public databases, Explore (gene families, rare diseases, cancers by body area), search with gene-name completion, favourites, sharing, French and English, offline Explore.
