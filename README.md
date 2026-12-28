# victorpajot.com

Site personnel de Victor Pajot, superviseur lighting. Site statique généré avec [Astro](https://astro.build), publié par Cloudflare Workers (même formule que `antoine-vit-site`).

## Commandes

| Commande          | Effet                                                   |
| ----------------- | ------------------------------------------------------- |
| `npm install`     | installe les dépendances                                |
| `npm run dev`     | serveur local sur http://localhost:4321                 |
| `npm run build`   | génère le site dans `dist/`                             |
| `npm run preview` | sert `dist/` en local pour vérifier avant mise en ligne |

## Où modifier quoi

| Je veux…                                         | Fichier                                         |
| ------------------------------------------------ | ----------------------------------------------- |
| changer le menu, l'e-mail, la description        | `src/data/site.ts`                              |
| ajouter / corriger un film                       | `src/data/films.ts`                             |
| écrire ce que j'ai fait sur un film | `src/content/films/<slug>.fr.md` et `.en.md` (modèle commenté dans chaque fichier ; bloc masqué tant qu'il est vide) |
| changer la bande-annonce ou les réalisateurs d'un film | `src/data/films.ts` (`trailer: { en, fr }` = identifiant YouTube) |
| ajouter l'affiche d'un film                      | `src/assets/films/<slug>.jpg` (le `slug` du film dans `films.ts`) ; sans fichier, un carton titre s'affiche |
| ajouter / retirer une autre version d'affiche (fondu) | `src/assets/films/variantes/<slug>-1.jpg`, `-2.jpg`… (numérotation sans trou) |
| changer une image de la bannière de l'accueil | les images sont fabriquées par des scripts (voir « Bannières de l’accueil » plus bas) ; la liste des versions est dans `src/data/bannieres.ts`. Après une nouvelle affiche : `python3 scripts/make_bannieres.py` |
| changer le texte d'une masterclass               | `src/data/masterclass.ts`                       |
| publier une masterclass en lecteur de slides (GIF animés) | exporter la présentation en PDF **et** en PPTX, puis `python3 scripts/make_masterclass.py <slug> export.pdf export.pptx` (le `slug` de `masterclass.ts`) ; vérifier le contenu au regard du NDA avant de publier |
| Quiz d'une masterclass | `src/data/quiz/<slug>.json` (questions, options, index des bonnes réponses `ok`, réponses attendues `ans`, questions ouvertes `reflexion`) ; images dans `public/quiz/<slug>/` |
| publier le PDF d'une masterclass                 | `public/files/masterclass/<slug>.pdf` ; plus proposé sur le site (il perd les animations), sauf en secours pour un navigateur sans JavaScript |
| rubrique Ressources (`/ressources/` : sommaire, masterclass, HDRI, liens) | `src/pages/ressources/index.astro` ; les lecteurs de masterclass restent sous `/masterclass/<slug>/` ; anciennes adresses dans `public/_redirects` |
| page des masterclass (`/masterclass/`), présentées une par une | `src/pages/masterclass/index.astro` ; on y arrive par l'image 3D de la page Ressources et par la bannière de l'accueil |
| ajouter un site recommandé (page Ressources)      | `src/data/links.ts`                             |
| HDRI de la page Ressources (EXR, aperçus, visionneuse 3D) | noms et lieux dans `src/data/hdri.ts`, puis `python3 scripts/make_hdri.py <dossier des EXR>` (copie les EXR dans `public/files/hdri/`, aperçus dans `public/hdri/`) ; visionneuse : `src/scripts/hdri-viewer.ts` (three.js servi par le site, chargé au clic) |
| ajouter / modifier un projet                     | `src/data/projects.ts` (sans `href` : pas de lien) ; captures dans `public/projets/<slug>/` |
| ajouter / modifier un cours interactif (Ressources, section Formations lighting) | `src/data/cours.ts` ; images dans `public/cours/<slug>/`, faites avec les bannières par `scripts/make_bannieres_cours.py` ; texte de la bannière : champ `texte` de `src/data/bannieres.ts` |
| ajouter des photos                               | déposer l'image dans `src/assets/photos/`, puis une ligne dans `src/data/photos.json` : `{ "file": "photos/nom.jpg", "fr": "légende", "en": "caption" }` |
| changer le parcours (CV)                         | `src/pages/parcours.astro` (liste `jobs`)       |
| changer un texte de page                         | `src/pages/<page>.astro`                        |
| couleurs, polices                                | `src/styles/global.css` (bloc `:root`) ; polices dans `public/fonts/` |
| image d'aperçu au partage d'un lien, icône du site | `scripts/make_share.mjs` et `public/favicon.svg`, puis `NODE_PATH=$(npm root -g) node scripts/make_share.mjs` (refait `partage.jpg`, `favicon.ico`, `apple-touch-icon.png`) |
| en-têtes envoyés par Cloudflare                  | `public/_headers`                               |

## Principes

- **Langues** : tout le site se lit en français et en anglais. Langue du navigateur, ou choix FR / EN (en-tête et pied de page), mémorisé. Texte court : `<T en="…" fr="…" />` ; paragraphe : deux blocs voisins `data-lang="fr"` et `data-lang="en"`. Tout nouveau texte existe dans les deux langues.
- **Style** : même famille qu'alphalyca.com : fond d'encre, texte crème, deux teintes (or `--or`, bleu ciel `--ciel`), panneaux arrondis, polices Lato (titres, étiquettes) et Oxygen (texte), les mêmes que antoine-vit.com (licence OFL, servies par le site ; correspondance des graisses en tête de `src/styles/global.css`). Aucun effet animé.
- **Images** : les sources restent dans `src/assets/` ; le site ne publie que des WebP redimensionnés (affiches 600 px de large au plus, photos 2000 px).
- **Cookies** : aucun, aucune mesure d'audience. `no-transform` dans `public/_headers` empêche Cloudflare d'injecter son script de statistiques.
- **Données perso** : seulement l'e-mail. Ni adresse ni téléphone.
- **Masterclass** : on ne publie que les PDF des slides, jamais les fichiers tiers du Drive (guides, extraits de films). Exception : les HDRI du dossier MASTERCLASS 02 › FILES › HDRI, prises par Victor, partagées en CC0 (domaine public) (section HDRI de la page Ressources).

## Mise en ligne (Cloudflare)

Tableau de bord Cloudflare : Workers & Pages, Créer, Importer un dépôt, choisir `victorpajot-site`. Commande de compilation : `npm run build`. Commande de déploiement : `npx wrangler deploy`. Chaque push sur `main` republie le site ; chaque autre branche reçoit une adresse de prévisualisation.

Nom de domaine : `victorpajot.com` et `www.victorpajot.com` (achetés chez Cloudflare, même compte) sont déclarés dans `routes` de `wrangler.jsonc` ; Cloudflare gère l'enregistrement DNS et le certificat. L'adresse `victorpajot-site.victorpajot.workers.dev` reste active ; les moteurs de recherche sont renvoyés vers `victorpajot.com` (adresse canonique).
| Images des tuiles Masterclass (fondu toutes les 3 s) | liste par masterclass dans `src/data/vignettes.json`, puis `python3 scripts/make_vignettes.py <slug>=<fichier.pptx> …` (les PPTX d'origine servent aux images en pleine définition) |
| Tuile Mac Guff Ligne (pubs & court) | entrée `mac-guff-ligne` dans `src/data/films.ts` ; mosaïque : `python3 scripts/make_mosaique.py mac-guff-ligne img1 img2 [img3 img4]` |
| CV PDF (FR/EN) | page `src/pages/cv.astro` (données de `src/data/parcours.ts`), puis `npm run build && node scripts/make_cv.mjs && npm run build` ; LinkedIn : `linkedin` dans `src/data/site.ts` |
| Bannières de l’accueil, montées bord à bord (paysage 3840 px ; téléphone : un format haut et, pour les grilles, un format court `-portrait-court.jpg`, le site prend le plus proche du cadre), une à quatre versions par rubrique, deux tirées au hasard à chaque passage. Ressources et Projets ont une bannière par élément, à la suite (Masterclass & quiz, HDRI ; Alpha Lyca, Antoine VIT), qui mènent chacune à sa partie de la page ; USD, IA et Ray tracing ouvrent directement leur site | Films et Photos : `python3 scripts/make_bannieres.py` ; HDRI (les quatre panoramas de `public/hdri/` avec leur nom) : `NODE_PATH=$(npm root -g) node scripts/make_bannieres_cartes.mjs` (choix des cartes en tête du script, images sources dans `scripts/sources/`) ; USD, IA et Ray tracing (rendus sans texte, le titre est posé par la page) : `scripts/cours/usd.py` et `scripts/cours/raytracing.mjs` recalculent les scènes des sites depuis leurs dépôts, puis `python3 scripts/make_bannieres_cours.py <dossier des rendus>` ; Masterclass (titre modélisé en 3D dans le décor des images USD) : `scripts/cours/masterclass.py`, puis `python3 scripts/make_bannieres_cours.py <dossier des rendus> masterclass` ; Alpha Lyca (captures du site bord à bord, deux versions) : `python3 scripts/make_bannieres_captures.py` ; Antoine VIT (une seule capture du site, version mobile sur téléphone) : `NODE_PATH=$(npm root -g) node scripts/make_banniere_antoine.mjs` ; liste des versions (`looks`) dans `src/data/bannieres.ts`, avec `sansTelephone` pour celles qu'on ne montrerait pas sur téléphone ; durée et nombre de versions par passage en tête du script de `src/components/Banniere.astro` |
