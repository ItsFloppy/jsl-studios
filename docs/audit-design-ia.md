# Audit du frontend : marqueurs « IA générique »

Date : 10 décembre 2026. Base : `main` à `3d758cf`.

Méthode : lecture complète de `app/(site)/site.css`, des pages (`/`, `/studios`, `/productions`,
`/about`, `/justin-souriau-levine`, 404), des composants et des scripts `lib/behaviors/`, puis
vérification dans le navigateur en local. Chaque page a été confrontée à une checklist de
200 effets par défaut des sites générés par IA. Seuls les points présents sont détaillés
ci-dessous ; les quelque 150 autres sont absents.

Légende : **✅ présent**, **◐ partiel**. Gravité : **🔴 à corriger** (légal, accessibilité,
promesse trompeuse), **🟠 marqueur visible**, **🟡 détail**.

---

## 1. Verdict

La structure du site **ne fait pas IA**. Il ne suit pas le parcours type d'une landing page
(hero centré, logos, fonctionnalités, étapes, témoignages, prix, FAQ, appel à l'action). Le hero
coupé Studios / Productions, l'anneau 3D de l'accueil et la liste d'équipe façon générique de
film lui donnent une identité. Tout le contenu est réel : films, équipe, partenaires, adresses,
téléphones. Il n'y a ni Inter, ni violet, ni police mono, ni icônes Lucide, ni mode sombre.

Les marqueurs IA se concentrent à trois endroits :

1. **Les textes**, surtout sur `/about` et `/justin-souriau-levine` : triplets, tirets
   cadratins, « not X, it's Y », titres qui finissent par un point.
2. **Les animations d'apparition**, posées sur presque chaque paragraphe, avec cascade.
3. **Les composants les plus récents** (cartes Productions, mosaïque Network, tuiles
   partenaires) : arrondis, ombres douces identiques, zoom et ombre qui grandit au survol.
   Ils forment une deuxième grammaire visuelle, plus générique que celle d'origine (angles
   droits, filets, typographie).

S'y ajoutent trois problèmes qui ne sont pas des questions de style : **aucune page légale**,
**un anneau de focus sous le contraste minimum** et **aucune image de partage**.

---

## 2. Problèmes détaillés

### 2.1 Légal et accessibilité 🔴

#### P1. Pages légales absentes (points 175, 186)

- Où : `components/SiteFooter.tsx:31`, `<span>Legal mentions · Privacy</span>`.
- Constat : c'est du texte, sans lien ni page derrière. Aucune page `/legal` ni `/privacy`.
- Pourquoi c'est grave : le site collecte des adresses e-mail (newsletter Mailchimp) et JSL a un
  bureau à Paris. Le RGPD impose d'informer les personnes inscrites (finalité, base légale,
  destinataire Mailchimp, transfert hors UE, durée, droits). La LCEN impose des mentions légales
  (éditeur, directeur de la publication, hébergeur). Un faux lien est aussi un signe classique
  de site généré.

#### P2. Anneau de focus sous le contraste minimum (points 48, 190)

- Où : `site.css:58`, `:focus-visible { outline: 2px solid var(--sky) }`, repris par
  `.team-row:focus-visible` (l. 680) et `.newsletter-form input:focus` (l. 288).
- Constat : ciel `#5FB8DC` sur blanc ≈ **2,2:1**. WCAG 2.2 (1.4.11 et 2.4.13) demande au moins
  **3:1** pour un indicateur de focus. On navigue au clavier presque à l'aveugle.
- Même famille, sans gravité : les tirets or `#F8C43A` sur blanc (≈ 1,6:1) dans « A studio — … »
  et « New York — Paris — … » sont décoratifs. Ils ne portent pas d'information, donc ils ne
  sont pas en faute.

#### P3. Textes alternatifs génériques ou faux (point 189)

- Où : `app/(site)/about/page.tsx`.
  - `alt="Feature still"` sur `feat-cowgirls`, `feat-tall-ship`, `bts-apartment-shoot` et
    `fash-hats-crew`. Les deux dernières ne sont **pas** des extraits de film : l'une est un
    tournage en appartement, l'autre une équipe mode.
  - `alt="Feature still — sun low over the desert"` : passable.
- Où : `app/(site)/page.tsx`, hero, `alt="JSL Productions"` et `alt="JSL Studios"`. Ces
  images servent de décor à des légendes qui disent déjà la même chose : il faut `alt=""`.

#### P4. Mosaïque Network vide sans JavaScript (point 184)

- Où : `about/page.tsx`, `<div className="network-mosaic" …></div>`, rempli uniquement par
  `lib/behaviors/about.ts`.
- Constat : sans JS, ou si le script échoue, l'onglet Network n'affiche aucun partenaire. Les
  moteurs de recherche ne voient pas les noms non plus.

### 2.2 Promesses trompeuses 🔴

#### P5. Cartes Productions sans lien qui réagissent comme des liens (point 148)

- Où : `components/ProdCard.tsx` (la `<div className="prod-card">` du cas sans vidéo) et
  `site.css:485-505`.
- Constat : une carte sans `videoUrl` garde la flèche ↗ (« Every card carries the arrow …, link
  or not yet »), le zoom de l'image, l'ombre qui grandit et le glissement de la flèche au survol.
  Le visiteur clique et rien ne se passe.

#### P6. Bouton « Watch the movie » inerte (point 171)

- Où : `components/FeatureCard.tsx`, `btn btn-sm btn-fill btn-static`.
- Constat : c'est le bouton le plus visible de la carte (rempli en or), et il ne fait rien.
  C'est un « bientôt disponible » qui ne le dit pas.

### 2.3 Textes 🟠

C'est la catégorie la plus visible pour un lecteur attentif. Les textes viennent en partie du
client (Sanity, retours V2 à V5), donc il faut corriger **avec** l'équipe, pas à sa place.

#### P7. Triplets et énumérations rythmées (point 160)

| Texte | Fichier |
|---|---|
| « Filmmaker. Producer. Storyteller. Studio Builder. » | `justin-souriau-levine/page.tsx` |
| « A studio — A production house — A creative platform » | `about/page.tsx` |
| « New York — Paris — The world » | `about/page.tsx` |
| « Spectacular / Ambitious / Modern … without losing … » (3 cartes) | `about/page.tsx` |
| « joy, entertainment, escapism, and movie magic » | `about/page.tsx` |
| « rhythm, spectacle, performance and emotion » | `justin-souriau-levine/page.tsx` |
| « the magic, beauty, emotion, and production value of cinema » | `about/page.tsx` |

#### P8. Formules « ce n'est pas X, c'est Y » (point 161)

- « cinema is not only about what you see. It is about what an audience feels. »
- « Cinema should not be confined to cinema. »

#### P9. Tirets cadratins en incise (point 162)

Au moins six sur `/about` (« — building relationships », « — combining the creative
freedom », « — inviting audiences », « — from the theatrical screen ») et un sur la page Justin
(« — building a studio where »).

#### P10. Titres qui finissent par un point et phrases symétriques (points 18, 19)

- « Let's change the world, one film at a time. » (H1 About et citation de l'accueil : la
  même phrase deux fois sur le site)
- « We make absolute cinema. », « New York City, 2020. », « Get in touch with us. »
- « Joy is why we started. Craft is how we keep it. »
- « Different projects. One vision. »

#### P11. Adjectifs creux et titres grandiloquents (points 155, 157)

« industry-leading », « high-end », « powerful storytelling », « globally recognized »,
« lasting relationships », « exciting future », « the sheer breadth »,
« The magic of cinema is what defines our destiny », « Connected by cinema ».

#### P12. Bloc newsletter générique (points 97, 163)

- Titre : « Stay up to date with the JSL Studios newsletter! »
- Sous-titre : « Sign up for our newsletter by providing us with your email address. »
  Il répète le titre et ne dit pas ce qu'on reçoit, ni à quelle fréquence.

#### P13. Boutons génériques (point 164)

« Learn more about us » (accueil), « Learn more » (menu About), « Learn more about us »
(premier onglet About).

### 2.4 Animation 🟠

#### P14. Fondu montant sur chaque élément, en cascade (points 132, 133)

- Où : `data-reveal` dans toutes les pages, `site.css:73-74` (translateY 26 px, 1,05 à 1,15 s).
- Constat : il est posé sur chaque paragraphe un par un (`data-delay` 80 / 160 / 240), sur
  chaque ligne d'équipe (`i * 70`), chaque titre de section et chaque carte. Sur `/about`, on
  attend que le texte arrive. C'est le marqueur IA le plus reconnaissable du site.

#### P15. Flèches partout (points 129, 130, 131)

- Boutons : « View on IMDb ↗ », « Watch the trailer ↗ », « Discover Justin's story → »,
  « ← Back to team » (deux fois sur la même page).
- Liens : « dj@jsl-studios.com → » (×3 cartes contact), « Learn more about X → ».
- Flèche qui glisse au survol : `.prod-arrow`, chevrons du carrousel.
- Styles mélangés (point 118) : flèches Unicode dans les boutons, SVG au trait fin dans les
  cartes.

#### P16. Zoom et ombre au survol sur toutes les cartes (points 134, 135, 200)

- Cartes Productions : zoom de l'image à 1,04, ombre qui grandit, flèche qui glisse, flou
  progressif, voile et opacité des cartes latérales. Cinq effets sur une seule carte.
- Tuiles Network : logo à 1,05 et ombre qui grandit.
- Tuiles partenaires : ombre dorée qui grandit.

### 2.5 Formes et couleurs 🟠

#### P17. Deux grammaires visuelles (points 53, 55, 56, 39)

| Ancienne (identité) | Nouvelle (générique) |
|---|---|
| Angles droits : films, vision, portraits, photos About | Arrondis `clamp(10–12px, …, 18px)` : cartes Productions, anneau, tuiles Network et partenaires |
| Aucune ombre, des filets | Ombre en deux couches `0 1px 2px` + `0 8–10px 26–30px rgba(…,.07–.1)` |
| | Halo doré sur les tuiles partenaires (`rgba(248,196,58,.1 → .28)`) |
| | Ombres sur des logos qui ne flottent pas |

Le mélange se voit d'une page à l'autre : `/studios` a l'air d'un autre site que `/productions`.

#### P18. Boutons en pilule partout (point 54)

`.btn`, `.tag-pill`, `.legend-pill`, le champ et le bouton de la newsletter sont tous en
`border-radius: 999px`.

#### P19. Bordure de couleur en haut des cartes, même séparateur partout (points 61, 73)

- `world-card` : `border-top: 2px` or ou ciel.
- Cartes contact : barre `c-bar` de 40 px.
- Le même trait d'accent de 56 px sur filet gris sous chaque titre de section
  (`features-head`, `prod-group-head`), plus `feature-facts::before`, `home-quote-bar`,
  `ceo-head`, `team-group-head` et `chapter-head`.

Ce trait est un choix assumé (commentaire « the site's recurring gold or sky touch »), mais
répété partout il ne signale plus rien.

#### P20. En-tête flou (points 57, 59)

`backdrop-filter: blur(16px)` sur l'en-tête et la barre d'onglets About, avec un fond déjà à
94 % d'opacité : le flou ne se voit pas et coûte en rendu.

### 2.6 Typographie 🟠 / 🟡

#### P21. Cormorant Garamond (point 5) 🟡

C'est un serif de la liste « de bon goût à la mode ». Il colle au sujet (cinéma classique) et
reste italique seulement : on peut le garder. Il est en revanche **surutilisé** : citations,
titres de films, rôles, légendes, méta du viewer, « click to close », « Learn more about ».
Il faut le réserver aux citations et aux titres d'œuvres.

#### P22. Syne en petit et en texte courant (point 27) 🟠

Syne est une police d'affichage (large, géométrique). Elle sert ici aussi au texte courant
(15 à 17,5 px) et aux labels en capitales de 9,5 à 11 px, où elle perd en lisibilité.

#### P23. Labels en capitales espacées partout (point 11) 🟡

Navigation, boutons, pastilles, `dt` des fiches, `prod-client`, `world-name`, `v-label`,
`foot-col-label`, `back-link`, `partner-band-name`, `net-tile-name`. Les surtitres ont été
retirés (3cff704), mais le réflexe reste sur tous les petits labels.

#### P24. Titres serrés et paragraphes gris (points 17, 22, 24) 🟡

- Tous les grands titres sont en `letter-spacing: -.04em` à `-.05em`, interlignage 0,9 à 1.
- Le motif « titre + paragraphe à 70 % » revient sur `/productions`, Network, Vision et la 404.
- Pied de page : `foot-col-label` en blanc à 45 % et 10 px, `foot-bottom` à 50 %.

#### P25. Trace de Space Grotesk (point 3) 🟡

`site.css:48` : `font-family: Syne, "Space Grotesk", Urbanist, system-ui, sans-serif`. Ces
polices ne sont jamais chargées : la pile ne sert à rien et trahit un modèle de départ.

### 2.7 Mise en page 🟡

#### P26. Hero plein écran sur mobile (point 79)

`.hero-split` occupe `100svh - header`. Sur téléphone, rien n'indique qu'il y a une suite.

#### P27. Zigzag image / texte (point 105)

Sur `/studios`, `FeatureCard` alterne gauche et droite d'une carte à l'autre. C'est acceptable
pour trois films, mais c'est le motif par défaut.

#### P28. Trois cartes de même structure, mur de logos, bento (points 80, 82, 84, 85)

Vision (3 cartes), contact (3 cartes), contact accueil (3 colonnes), mosaïque Network dense.
Le contenu est réel, donc ce n'est pas grave en soi. Ça le devient parce que ça s'ajoute à P14
et P17.

#### P29. Sections répétées à l'identique (points 108, 112)

Mêmes espacements `clamp(40px,4.6vw,72px)` / `clamp(48px,6vw,92px)` partout. Sur la page
Justin, quatre chapitres ont exactement la même structure (titre + filet coloré + texte +
citation italique).

### 2.8 Technique 🟡

#### P30. Pas d'image de partage (point 126) 🟠

`app/(site)/layout.tsx` déclare un `openGraph` sans `images`, et il n'y a aucun fichier
`opengraph-image`. Un lien partagé sur LinkedIn, WhatsApp ou iMessage s'affiche sans visuel,
ce qui est dommage pour une société de production.

#### P31. © figé (point 174)

`components/SiteFooter.tsx:30` : « © 2026 » est écrit en dur.

#### P32. Pas de liens vers les réseaux (point 186)

La colonne « Follow » est en commentaire dans le pied de page, en attente des URL de JSL.

#### P33. Commentaires bannières (point 185)

`{/* ============ Story ============ */}` dans `about/page.tsx`. Les visiteurs ne les voient
pas, et le reste des commentaires du dépôt est utile : rien d'urgent.

---

## 3. Ce qu'il faut garder

Ces éléments font l'identité du site. Les corrections ne doivent pas les toucher :

- Le hero coupé Studios / Productions et son effet de rideau.
- L'anneau 3D de l'accueil.
- La liste d'équipe façon générique, avec le portrait fixe et la bio.
- La palette or / ciel liée aux deux pôles (or = Studios, ciel = Productions).
- Les vraies images (extraits, tournages, défilés) et les vrais contenus.
- Le rendu serveur, la 404 personnalisée, le formulaire qui envoie vraiment à Mailchimp, et le
  respect de `prefers-reduced-motion`.

---

## 4. Plan de correction

Ordre : d'abord ce qui est légal ou trompeur, ensuite ce qui se voit le plus, enfin les
détails. Chaque lot est un commit. Après chaque lot : `npm run lint`, `npm run typecheck`, et
vérification à 360, 390, 768 px, en paysage (844×390) et sur ordinateur (règle du CLAUDE.md).

### Lot 1 : légal 🔴 (P1, P32)

**Bloqué tant qu'on n'a pas les informations de la société.** À demander à Justin :
raison sociale (Justin Souriau-Levine Studios LLC ?), adresse du siège, nom du directeur de la
publication, numéro d'immatriculation, contact RGPD.

1. Créer `app/(site)/legal/page.tsx` : éditeur, directeur de la publication, hébergeur
   (Netlify, Inc.), crédits photos.
2. Créer `app/(site)/privacy/page.tsx` : données collectées (adresse e-mail seulement),
   finalité, base légale (consentement), destinataire (Mailchimp / Intuit, transfert vers les
   États-Unis), durée, droits et adresse de contact, absence de cookies et de traceurs.
3. Dans le pied de page, remplacer le `<span>` par deux vrais liens `<a>`.
4. Ajouter une ligne sous le champ de la newsletter, avec un lien vers `/privacy`.
5. Ajouter les deux pages à `app/sitemap.ts`.
6. Plus tard, quand les URL seront connues : décommenter la colonne « Follow ».

### Lot 2 : accessibilité et promesses tenues 🔴 (P2, P3, P5, P6)

1. **Focus** : `:focus-visible { outline: 2px solid var(--ink) }`. Sur les fonds sombres (hero,
   pied de page, cartes Productions), ajouter une règle locale en blanc. Le champ de la
   newsletter passe aussi à l'encre au focus.
2. **Cartes sans lien** : dans `site.css`, limiter le survol aux liens (`a.prod-card:hover`,
   `a.prod-card:hover .prod-thumb img`, `a.prod-card:hover .prod-arrow`). Dans `ProdCard.tsx`,
   n'afficher la flèche ↗ que si `project.videoUrl` existe, et corriger le commentaire.
3. **Bouton inerte** : remplacer « Watch the movie » sans lien par une mention simple,
   « Coming soon » ou la date de sortie, en texte et non en bouton. Supprimer `.btn-static`.
4. **Textes alternatifs** :
   - Hero de l'accueil : `alt=""` sur les deux images (décor, les légendes portent le sens).
   - About : décrire chaque image (« Two cowgirls on horseback, still from … », « Behind the
     scenes of an apartment shoot », « Fashion crew in hats backstage », etc.). Demander les
     titres des films si besoin.

### Lot 3 : animations 🟠 (P14, P15, P16)

1. **Apparitions** :
   - Retirer `data-reveal` des paragraphes un par un, des lignes d'équipe et des titres de
     section.
   - Le garder sur les blocs qui le méritent : cartes de films, cartes Vision, carrousels
     Productions, photo de Justin. Un seul niveau, sans `data-delay`.
   - Réduire le déplacement à 12 px et la durée à 0,7 s.
2. **Flèches** :
   - Garder ↗ uniquement pour les liens externes (IMDb, bande-annonce, vidéo), comme signal
     de sortie du site.
   - Retirer → de « Discover Justin's story », des adresses e-mail des cartes contact et de
     « Learn more about X ».
   - Garder un seul « ← Back to team » sur la page Justin (celui du haut).
   - Utiliser le même SVG que les cartes pour ↗ dans les boutons, pour un seul style.
3. **Survol des cartes** :
   - Cartes Productions : garder le zoom lent de l'image, retirer l'ombre qui grandit et le
     glissement de la flèche (la flèche passe juste en blanc).
   - Tuiles Network et partenaires : retirer le zoom et les ombres au survol. Le survol passe
     le logo de gris à couleur, ou souligne le nom.

### Lot 4 : une seule grammaire visuelle 🟠 (P17, P18, P19, P20)

**Décision à prendre avant de coder** : revenir aux angles droits partout (cohérent avec le
cinéma, les filets et le générique), ou adopter l'arrondi partout. La recommandation est
**les angles droits** : c'est ce qui distingue le site, et le cadre d'un film est rectangulaire.

1. Rayon : une seule variable `--radius` (0, ou 2 à 4 px au plus) appliquée aux cartes
   Productions, à l'anneau, aux tuiles Network et partenaires.
2. Ombres : supprimer les ombres des tuiles de logos (un filet `var(--line)` suffit) et le halo
   doré des tuiles partenaires (un filet or plein à la place). Garder une seule ombre, sur les
   cartes Productions, sans variation au survol.
3. Pilules : garder les boutons d'action en pilule si on veut (c'est un vrai choix), mais
   passer les pastilles de genre et les filtres Network en rectangles à filet, ou en texte
   souligné, pour distinguer « étiquette » et « action ».
4. Trait d'accent : le garder sous les titres de section de `/studios` et `/productions`, où
   il code la couleur du pôle. Le retirer des fiches films (`feature-facts::before`), des
   cartes contact (`c-bar`), de la citation d'accueil (`home-quote-bar`) et des cartes « two
   worlds » (remplacer la bordure haute par le nom du pôle en couleur).
5. En-tête : retirer `backdrop-filter` et passer le fond à `var(--paper)` opaque, pour
   l'en-tête comme pour la barre d'onglets.

### Lot 5 : textes 🟠 (P7 à P13)

Les textes appartiennent au client. **Préparer une proposition de réécriture**, la faire
valider par Justin, puis la saisir dans les fichiers (ou dans le Studio pour ce qui y vit).
Vérifier l'historique du Studio avant d'écraser quoi que ce soit.

Règles de réécriture :

1. Au plus un triplet par page. Remplacer les autres par un fait précis : « Filmmaker.
   Producer. Storyteller. Studio Builder. » devient par exemple « Director, producer, former
   American Ballet Theatre dancer ».
2. Supprimer les deux « not X, it's Y » ou les reformuler en affirmation simple.
3. Au plus un tiret cadratin par page : remplacer les autres par un point ou une virgule.
4. Les titres ne finissent pas par un point, sauf les vraies citations.
5. Ne pas utiliser la même phrase deux fois : « Let's change the world, one film at a time »
   reste sur l'accueil ; le H1 About devient autre chose (par exemple le nom de l'onglet).
6. Remplacer chaque adjectif creux par un fait : « industry-leading » → ce que le studio a fait ;
   « powerful storytelling » → un exemple ; « globally recognized » → les prix (Emmy, DGA).
7. Newsletter : dire ce qu'on reçoit et à quel rythme (« New films, shoots and screenings, a few
   times a year »), et supprimer la phrase qui répète le titre.
8. Boutons : remplacer « Learn more about us » par la destination réelle (« Our story »,
   « Meet the team »).

### Lot 6 : typographie 🟡 (P21 à P25)

1. Retirer `"Space Grotesk", Urbanist` de la pile de polices.
2. Réserver Cormorant aux citations et aux titres d'œuvres (films, projets). Les rôles,
   méta du viewer, « click to close » et « Learn more about » passent en Syne.
3. Labels en capitales : les garder pour la navigation et les onglets. Passer les autres
   (`dt`, `world-name`, `v-label`, `foot-col-label`, `prod-client`) en casse normale, à
   graisse 600 ou en couleur d'accent.
4. Lisibilité de Syne : remonter les labels sous 11 px à 11 px au minimum, et vérifier le
   texte courant à 360 px. Si Syne fatigue en lecture longue (page Justin), tester une police
   de texte auto-hébergée pour les paragraphes. Ce serait un ajout de police : à valider.
5. Pied de page : `foot-col-label` et `foot-bottom` à 60 % d'opacité au moins.
6. Varier le tracking : garder `-.04em` pour les très grands titres seulement ; les titres de
   section (22 à 32 px) passent à `-.01em`.

### Lot 7 : mise en page et technique 🟡 (P4, P26 à P31)

1. **Image de partage** : un `opengraph-image` 1200×630 par section (accueil, Studios,
   Productions, About), fait à partir des images du hero. Fichier statique dans `app/`, pas de
   génération à la volée (coût Netlify).
2. **©** : `© {new Date().getFullYear()}` dans `SiteFooter.tsx` (le pied de page est rendu en
   ISR, l'année se met à jour seule).
3. **Network sans JS** : rendre la liste des partenaires côté serveur (une `<ul>` de noms et de
   logos dans `.network-mosaic`), que le script réorganise ensuite au lieu de la créer.
4. **Hero mobile** : limiter la hauteur à environ 85 svh en portrait, pour qu'une bande de la
   section suivante dépasse et montre qu'il y a une suite.
5. **Page Justin** : varier un chapitre sur deux (par exemple une photo dans un chapitre, une
   citation en grand hors colonne dans un autre).
6. **Commentaires bannières** : retirer les `{/* ============ … ============ */}`.

---

## 5. Suivi

Le plan a été appliqué en entier sur une branche `design/audit-ia`, puis abandonné le
10 décembre 2026. Deux choses ont été gardées sur `main` :

- un arrondi commun de 2 px (`--radius`) sur les images du carrousel de l'accueil, les cartes
  Productions et les cartes Network ;
- le lot 1 : les pages `/legal` et `/privacy`, liées depuis le pied de page, le formulaire de
  newsletter et le sitemap. À faire valider : directeur de la publication, siège, absence de
  numéro d'immatriculation, mention du cadre UE–États-Unis pour Mailchimp.

Le reste du plan reste à faire, si on le reprend.

Non traité : la page Justin cite des « collaborations » avec Henry Mancini, Victor Young et
Stephen Sondheim, morts avant ou au début de sa carrière. Il s'agit sans doute de musiques
utilisées : à reformuler avec Justin.

Rappels du CLAUDE.md pour l'exécution : pas de `style=` inline dans le rendu serveur, liens
internes en `<a>`, `lint` et `typecheck` verts avant chaque commit, contrôle à 360, 390,
768 px et en paysage. Les changements de forme des données Sanity (lot 5 si des champs
changent) se déploient **avant** toute écriture dans le dataset.
