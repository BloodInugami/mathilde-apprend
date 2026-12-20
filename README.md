# Joue avec Tiflamme !

Un petit jeu de révision pour enfants qui commencent à lire. Il se joue au pouce sur un téléphone, marche hors ligne et n'envoie aucune donnée : la progression reste dans le navigateur.

Jouer : https://bloodinugami.github.io/mathilde-apprend/

## Ajouter un sujet

Un sujet = un fichier JSON dans `public/sujets/`. Il n'y a pas de code à toucher.

1. Crée un fichier, par exemple `public/sujets/animaux.json`. Garde un nom simple, sans espace ni accent, et ne le change plus ensuite : la progression y est liée.
2. Pars de cet exemple, avec les 5 types les plus simples (les 4 autres sont juste après) :

```json
{
  "theme": "Les animaux",
  "emoji": "🐮",
  "groupes": [
    {
      "id": "ferme",
      "nom": "La ferme",
      "symbole": "vache",
      "couleur": "#E8A33D",
      "fiche": { "lieu": "l'étable", "objets": "le foin et la paille" }
    },
    {
      "id": "mer",
      "nom": "La mer",
      "symbole": "poisson",
      "couleur": "#4A7BD0",
      "fiche": { "lieu": "l'océan" }
    }
  ],
  "questions": [
    {
      "id": "a01",
      "type": "qcm",
      "groupe": "ferme",
      "question": "Qui donne du lait ?",
      "choix": ["la vache", "la poule", "le requin"],
      "reponse": 0,
      "explication": "La vache donne du lait."
    },
    {
      "id": "a02",
      "type": "symbole",
      "groupe": "mer",
      "question": "Qui vit dans la mer ?",
      "choix": ["🐮", "🐟", "🐔"],
      "reponse": 1,
      "explication": "Le poisson vit dans la mer."
    },
    {
      "id": "a03",
      "type": "trou",
      "groupe": "ferme",
      "phrase": "La poule pond des ___.",
      "choix": ["pommes", "cailloux", "œufs"],
      "reponse": 2
    },
    {
      "id": "a04",
      "type": "vrai_faux",
      "groupe": "mer",
      "question": "Le requin vit à la ferme.",
      "reponse": false,
      "explication": "Non, le requin vit dans la mer."
    },
    {
      "id": "a05",
      "type": "tri",
      "consigne": "Range chaque animal.",
      "cases": ["ferme", "mer"],
      "elements": [
        { "label": "vache", "case": "ferme" },
        { "label": "requin", "case": "mer" }
      ]
    }
  ],
  "recompenses": {
    "bonbons_par_bonne_reponse": 1,
    "bonbons_bonus_partie_parfaite": 3,
    "stickers_bonus_partie_parfaite": 1,
    "questions_par_partie": 10
  }
}
```

Les 4 autres types vont aussi dans `questions` :

```json
{ "id": "a06", "type": "memory", "groupe": "ferme", "consigne": "Retrouve les paires.", "paires": [["vache", "🐮"], ["poule", "🐔"], ["cochon", "🐷"]] }
```

`memory` : des cartes à retourner deux par deux. 3 à 5 paires. C'est toujours juste, même après plusieurs essais.

```json
{ "id": "a07", "type": "ecoute", "groupe": "ferme", "dire": "{cow}", "choix": ["🐮", "🐔", "🐷"], "reponse": 0, "explication": "{Cow}, c'est la vache." }
```

`ecoute` : la voix dit `dire`, l'enfant touche la bonne réponse. C'est la seule lecture automatique du jeu, et le bouton muet la coupe. `dire` n'est jamais affiché avant la réponse. Sans synthèse vocale, ces questions sont sautées.

```json
{ "id": "a08", "type": "ordre", "groupe": "mer", "consigne": "Range du plus petit au plus grand.", "elements": ["crevette", "thon", "baleine"] }
```

`ordre` : des étiquettes à ranger. 3 à 5 éléments, écrits dans le bon ordre : le jeu les mélange. Garde des mots courts (5 ou 6 lettres quand il y a 5 éléments).

```json
{ "id": "a09", "type": "relier", "groupe": "ferme", "consigne": "Relie chaque petit à sa maman.", "paires": [["veau", "vache"], ["poussin", "poule"], ["agneau", "brebis"]] }
```

`relier` : deux colonnes à relier. 3 ou 4 paires. C'est juste avec 1 erreur au plus.

3. Envoie-le sur GitHub (`git add`, `git commit`, `git push`). Le site se met à jour en une ou deux minutes. Sur le téléphone, ouvre le jeu avec du réseau pour recevoir la nouvelle version.

S'il y a une faute dans le fichier, la mise en ligne s'arrête et l'ancienne version du site reste en place. Le message dans l'onglet « Actions » du repo dit quelle question corriger. Pour vérifier avant d'envoyer : `npm test`.

### À savoir

- **`reponse`** est la position du bon choix, en comptant à partir de 0. Le jeu mélange les choix à l'affichage. Pour `vrai_faux`, c'est `true` ou `false`.
- **`id`** : un par question, jamais réutilisé ni modifié, car l'historique des réponses s'en sert.
- **`groupe`** (facultatif) sert au taux de réussite par groupe dans l'espace parent.
- **`groupes`** alimente les fiches « Je révise » et les maisons du `tri` (3 maisons au plus, pour tenir à l'écran). Sans fiches ni tri, mets une liste vide : `[]`.
- **`fiche`** : `lieu`, `livre` et `fete` sont montrés en premier, avec le `symbole`. Les autres rubriques vont sous « Encore plus ».
- **`tri`** : 3 mots ou plus, montrés 3 à la fois. Un mot sans dessin s'affiche en texte.
- **`explication`** (facultatif) s'affiche après la réponse.
- **`image`** (facultatif) : une ligne d'emojis montrée en grand sous la question, jamais lue par la voix. Exemple : `"image": "🍎🍎 + 🍎"`.
- **Mots étrangers** : écris-les entre accolades, par exemple `"{Red}, c'est rouge."`. Ils s'affichent sans les accolades, en gras et en couleur, et le 🔊 les dit avec la voix de la langue du sujet. Indique cette langue au début du fichier, à côté de `theme` : `"langue_etrangere": "en-GB"`. Les accolades peuvent contenir le trou : `"On dit {good ___}."`.
- Un choix fait seulement d'emojis n'a pas de bouton 🔊 : la voix dirait « cercle rouge » et donnerait la réponse.
- Un type de question que le jeu ne connaît pas est ignoré.
- **Plusieurs sujets** : dès le deuxième fichier, l'accueil montre un bouton « Changer » pour choisir le thème. Les bonbons et l'album sont communs, les progrès sont séparés.

## L'aventure du dragon

À chaque quiz terminé, tous sujets confondus, le dragon avance de 2 cases sur « Mon aventure ». Un chemin a 30 cases, soit 15 quiz :

- cases 10 et 20 : un coffre, avec de 10 à 20 bonbons (au hasard) ;
- case 30 : le grand trésor, avec 25 bonbons, 1 dragon légendaire doré (une surprise, qu'on ne trouve que là) et 1 sticker (l'enfant choisit entre deux thèmes), puis un nouveau chemin s'ouvre.

Les décors tournent : la jungle, le temple dans les arbres, la rivière aux nénuphars, puis on recommence au niveau suivant. Le dragon avance sur la carte quand l'enfant l'ouvre, et c'est là que les coffres s'ouvrent.

Les règles (cases par quiz, nombre de cases, contenu des coffres) sont dans `src/aventure.ts`, les dessins dans `src/carte.ts`.

## Stickers et dessins

### Ajouter un sticker

Les stickers sont dans `src/stickers.json`, communs à tous les sujets. L'enfant en gagne 1 par partie, plus `stickers_bonus_partie_parfaite` si tout est juste du premier coup. Le jeu propose deux catégories pas encore finies, jamais celle où l'enfant a déjà le plus de stickers (sauf égalité, ou s'il ne reste pas assez d'autres catégories), et le sticker est une surprise.

- `id` : unique, et jamais modifié ensuite, car l'album de l'enfant s'en sert.
- `theme` : un emoji, une espace, puis un nom court. Un nouveau thème crée une nouvelle catégorie.
- Sans `emoji`, le jeu montre le dessin `public/dessins/<id>.svg`.
- `element` (facultatif) affiche une case du tableau périodique.
- `legendaire: true` : sticker doré, donné seulement par le grand trésor de l'aventure, jamais proposé au choix. Il lui faut une `origine`, affichée après « Dragon » (« de Chine »).

### Ajouter un dessin

Les questions `symbole`, `tri`, `memory` et `relier` et les fiches cherchent leurs dessins dans `public/dessins/`. Le nom du fichier est le mot en minuscules, sans article ni accent : « l'église » utilise `eglise.svg`. Sans dessin, le texte (ou l'emoji) s'affiche à la place.

N'utilise que des dessins que tu as le droit de publier : le site est public.

## Sauvegarder la progression

Dans l'espace parent (l'icône de réglages en bas de l'accueil), « Sauvegarder » enregistre un fichier dans les téléchargements. « Restaurer une sauvegarde » le reprend, après une confirmation. Le fichier reste sur l'appareil : pour le garder ailleurs, copie-le toi-même.

Toujours dans l'espace parent, « Image de l'accueil » choisit entre le soir de Noël (neige, Tiflamme en bonnet) et l'arc-en-ciel. Le choix vaut pour ce téléphone. Les deux décors sont dans `src/decor.ts`, le bonnet dans `src/mascotte.ts`.

## Réglages

- Code de l'espace parent : `CODE_PARENT` dans `src/reglages.ts`.
- Si le repo change de nom, adapte `base` dans `vite.config.ts`.

## Développer

Il faut Node 24.

```sh
npm install
npm run dev      # jeu en local
npm test         # moteur, progrès et vérification des sujets
npm run build    # version à publier, dans dist/
```

Chaque `git push` sur `main` lance les tests puis publie le site (`.github/workflows/deploy.yml`).

Police : [Andika](https://software.sil.org/andika/) (SIL, licence OFL).
