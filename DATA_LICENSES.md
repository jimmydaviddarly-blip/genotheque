# Licences des données · Data licences

Le code de Génothèque est sous licence AGPL-3.0-or-later ([LICENSE](LICENSE), [NOTICE.md](NOTICE.md)). Les données ne le sont pas : elles restent la propriété de leurs producteurs et sous leur propre licence. Génothèque les présente dans sa propre mise en forme (tri, traduction des libellés, extraits). Aucun producteur n'approuve ni ne cautionne cette appli.

*The code is AGPL-3.0-or-later licensed. The data is not: it stays under each producer's licence, as listed below. No producer endorses this app.*

## Données intégrées à l'appli (`public/data`)

| Données | Attribution | Licence |
|---|---|---|
| Classifications et maladies rares | Orphadata Science : données en libre accès d'Orphanet. © INSERM 1999. Disponible sur https://sciences.orphadata.com. Version des données indiquée dans l'appli (page À propos). Classifications réorganisées pour l'affichage. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Noms et familles de gènes | HGNC, HUGO Gene Nomenclature Committee, https://www.genenames.org | CC0 |
| Traductions françaises des symptômes | Human Phenotype Ontology Consortium, https://hpo.jax.org, traductions officielles (dépôt hpo-translations). Contenu non modifié, date affichée dans l'appli. | [Licence HPO](https://human-phenotype-ontology.github.io/license.html) |
| Liens gène-maladie évalués | Clinical Genome Resource (ClinGen), https://clinicalgenome.org, date du fichier affichée. | CC0 |
| Pharmacogénétique | Clinical Pharmacogenetics Implementation Consortium (CPIC), https://cpicpgx.org | CC0 |
| Annotations cliniques de pharmacogénétique (niveaux 1 et 2 par gène, 1 à 3 par variant rs) | ClinPGx, ex-PharmGKB (Université Stanford), https://www.clinpgx.org, date des données affichée. Données triées et réduites (variant, niveau, catégorie, médicaments, maladies) : ces extraits restent sous CC BY-SA 4.0. ClinPGx n'approuve ni ne cautionne Génothèque. | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Noms des médicaments en France | Base de données publique des médicaments, https://base-donnees-publique.medicaments.gouv.fr, date des données affichée, dont les avis de la HAS (service médical rendu, ASMR) et les liens vers ces avis. Réutilisation sans altération, ni approuvée ni cautionnée par l'ANSM, la HAS ou l'Assurance maladie. | Conditions de réutilisation du site |
| Médicaments autorisés dans l'Union européenne | Agence européenne des médicaments (EMA), https://www.ema.europa.eu/en/medicines/download-medicine-data, date des données affichée. Avis légal de l'EMA : reproduction autorisée, y compris commerciale, si l'EMA est citée comme source dans chaque copie ; logo de l'EMA non utilisé. | Reproduction autorisée avec citation |

## Données lues en direct

| Base | Licence |
|---|---|
| NCBI Gene, dbSNP, ClinVar, ClinicalTrials.gov | Domaine public (États-Unis) |
| MyGene.info, MyVariant.info (BioThings, Scripps Research) | Licences des sources d'origine |
| gnomAD v4 (Broad Institute) : fréquences et tolérance des gènes aux variations | Ouvert, citation demandée |
| Human Protein Atlas (Uhlén et al., Science, 2015 ; Thul et al., Science, 2017), https://www.proteinatlas.org : lieu de la protéine dans la cellule | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), lien direct vers la fiche du gène |
| PanelApp (Genomics England) | Simple lien vers la page du gène, aucune donnée reprise (conditions d'utilisation : tous droits réservés, pas d'usage diagnostique) |
| Fréquences des projets de populations (1000 Genomes, HapMap, SGDP, HGDP, TOPMed, PAGE, ALSPAC, TwinsUK, GoNL, GenomeDK, FINRISK, Korea1K, KoVariome, ToMMo, Qatar…) | Chiffres agrégés publiés par dbSNP (NCBI), domaine public ; Génothèque ne montre que ces fréquences, jamais de données individuelles |
| GWAS Catalog (NHGRI et EMBL-EBI) | Ouvert, citation demandée |
| Notation des mutations : VariantValidator (Freeman et al., Human Mutation, 2018), Ensembl VEP (EMBL-EBI), NLM Clinical Tables (ClinVar) | Services ouverts, citation demandée pour VariantValidator ; données ClinVar du domaine public. Aucune donnée n'est conservée par Génothèque |
| UniProt | CC BY 4.0 |
| AlphaFold DB (EMBL-EBI et Google DeepMind) | CC BY 4.0 |
| STRING | CC BY 4.0 (réseau filtré et redessiné) |
| Reactome | CC0 |
| Gene Ontology (Gene Ontology Consortium), via QuickGO (EMBL-EBI) | CC BY 4.0 |
| Open Targets Platform | CC0 |
| ChEMBL (EMBL-EBI), via Open Targets | CC BY-SA 3.0 |
| GTEx Portal v8 : the GTEx Project was supported by the Common Fund of the Office of the Director of the NIH, and by NCI, NHGRI, NHLBI, NIDA, NIMH and NINDS | Données ouvertes, citation demandée |
| Scores via dbNSFP : AlphaMissense (Google DeepMind, CC BY 4.0), REVEL, CADD | dbNSFP [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/), usage non commercial |
| Wikipédia (résumés, avec lien vers l'article) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| Wikidata | CC0 |
| Notices des médicaments américains (FDA, via openFDA) : nombre de notices par médicament qui citent un gène | Domaine public (États-Unis) ; openFDA demande de ne pas s'y fier pour une décision médicale |

Génothèque est un projet gratuit et non commercial, sans publicité. Une réutilisation commerciale de ce code devrait retirer ou relicencier les scores dbNSFP, REVEL et CADD.

## Logiciels et polices livrés avec le site

3Dmol.js (BSD-3-Clause, avec three.js, jQuery et GLmol sous MIT), polices Inter et Plus Jakarta Sans (SIL Open Font License 1.1). Textes complets : [public/THIRD_PARTY_NOTICES.txt](public/THIRD_PARTY_NOTICES.txt), servi avec le site.
