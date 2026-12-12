# Hot Takes 🌶️

*Profile-card speed dating* — l'activité de présentation des **membres** au **Souper d'accueil du CIA** (Club d'Intelligence Artificielle, Université Laval). Le 3e petit frère de [The Bluff Game](../bluff/) (les projets) et [Coupable!](../coupable/) (les leaders) — même ADN de famille, mais **sa propre identité** : claire, chaude, vibrante (The Bluff Game joue le bleu roi; ici c'est le feu).

**Page en ligne : https://ulyssegagne.github.io/cia-souper-accueil/hot-takes/**

> Un des trois jeux de l'[app du souper](../README.md). Ce README vient du dépôt d'origine du jeu, `cia-hot-takes`, fusionné ici le 11 décembre 2026 avec tout son historique. Il décrit la version d'origine, à 14 questions; celle jouée au souper (l'`index.html` de ce dossier) en a 11, dont quelques nouvelles, et ouvre le fil Discord pour y coller le profil.

*À projeter en salle : chaque personne ouvre la page sur son téléphone, se fait une carte, puis répond à une question par ronde. À chaque rotation de tablée, une nouvelle question, une nouvelle discussion.*

---

## Le jeu

Les membres se présentent… en se **jugeant** un peu. Chaque ronde, **un** format viral prend tout l'écran — *this or that*, *smash or pass*, *would you rather*, *tier list*, *date · marry · kill*, *spectrum*… — et **c'est le format la vedette**. Presque zéro écriture : tu **tapes**, tu **swipes**, tu **glisses**. Ta réponse s'affiche ensuite en **gros et en couleur**, assez pour se lire de l'autre bord de la table.

Chaque format a son **monde de couleur** et sa **mécanique** à lui, pour que la soirée ne donne jamais l'impression de refaire deux fois le même jeu : l'écran se coupe en deux, une carte se swipe façon Tinder, on glisse des items dans une tier list, on place un curseur sur un spectre…

Mais le tap n'est qu'un prétexte. La vraie game, c'est les 5 minutes de **« attends, pourquoi t'as pris ça?! »** qui suivent. Les questions portent un costume IA/CS (c'est le club), mais le sujet, c'est **toujours la personne** en face.

À la fin, l'app assemble toutes tes réponses en un **profil** propre que tu copies-colles dans le thread Discord. La salle se retrouve avec un mur de mini-profils de tout le monde qui était là.

> Les deux règles d'or de chaque question : **le pourquoi est le payload**, et **c'est la personne, pas le sujet**. Elles se vivent dans le design — jamais écrites à l'écran. (Détails dans [`questions.md`](questions.md).)

## Comment jouer

1. **Fais ta carte** — ton prénom, ton bac, ton année. Une carte de profil se remplit en direct pendant que tu choisis. C'est le seul endroit où on écrit (avec l'ouverture « pourquoi t'es ici »).
2. **Réponds à la question courante** — un tap, un swipe ou un glissé suffit. Ta réponse s'affiche en grand : pose le téléphone à plat, la table la lit.
3. **Jase.** Demande « pourquoi? » à ton voisin. C'est là que ça se passe.
4. **Suivant →** quand t'es prêt. (La rotation des *personnes* dans la salle, c'est l'hôte qui la gère, pas l'app.)
5. **À la fin → « Copier mon profil »** et colle-le dans le thread Discord.

En haut de chaque écran, un HUD volontairement discret — le **numéro** de la question courante (ex. `6/12`) et l'**engrenage ⚙**, teintés au fond pour se faire oublier. L'engrenage (et le bouton « Modifier » sur chaque réponse) permet de revenir sur n'importe quelle question; le numéro juste à côté rend clair que c'est là qu'on navigue. Pas de nom épinglé, pas de fioritures : 80 % de l'attention reste sur la question courante.

Le téléphone ne fait que **ta carte** : pas de compte, pas de serveur, aucune donnée qui sort. Tout roule localement, même hors ligne une fois la page chargée. La seule « donnée partagée », c'est ton profil que **tu** choisis de copier.

## Les formats

Au moins une question de chaque, bakées dans l'app (le reste de la banque est dans [`questions.md`](questions.md)). Chaque format a sa mécanique :

| Format | Mécanique | Exemple baké |
|---|---|---|
| This or that | écran coupé en 2, tape → ça remplit | *Bouba ou Kiki?* |
| Pourquoi t'es ici | champ ≤ 3 mots (l'ouverture) | *Pourquoi t'es ici, au juste?* |
| Pick your fighter | *character select*, 4 tuiles | *Quelle créature d'entraînement es-tu?* |
| Smash or pass | carte à swiper (Tinder) | *Laisser une IA coder ton projet au complet.* |
| Red flag / green flag | 2 gros drapeaux | *« push direct sur main »* · *l'IA qui répond à ta mère* |
| Overrated / underrated | 2 gros boutons (gris terne ↔ arc-en-ciel) sur fond sombre | *Le « prompt engineering ».* |
| Would you rather | 2 gros choix + « ou » | *Coder sans Internet, ou sans IA?* |
| Tier list | **glisser-déposer** (ou tap) dans S→F | *Quel bac survit à l'apocalypse zombie?* |
| Date · Marry · Kill | **glisser** les 3 cibles dans les 3 cases | *Clippy · ChatGPT · le prof qui interdit l'IA* |
| Spectrum | curseur **vertical** cranté | *Technosolutionniste ↕ catastrophiste* |
| We're so back / it's over | 2 gros choix | *Le marché de l'emploi en info dans 5 ans.* |

## Modifier les questions

Tout est dans la constante `QUESTIONS`, au haut du `<script>` dans [`index.html`](index.html). L'**ordre de la liste = l'ordre de jeu**. Chaque entrée déclare son `format`, et le moteur choisit le bon rendu, la bonne mécanique et le bon monde de couleur :

```js
const QUESTIONS = [
  {
    id:"bouba-kiki", format:"split", hero:"This or that", plabel:"bouba / kiki",
    bg:"", dark:true,                 // le « split » peint lui-même ses 2 moitiés
    options:[
      { key:"bouba", label:"Bouba", color:"#7c3aed" },
      { key:"kiki",  label:"Kiki",  color:"#ffb300" },
    ],
  },
  // …
];
```

- **`format`** : `split` · `text` · `pick` · `swipe` · `flag` · `rate` · `wyr` · `tier` · `fmk` · `spectrum` · `binary`.
- **`hero`** : le nom du **format**, affiché en gros — c'est la vedette de l'écran. **`prompt`** : la question précise (optionnel). **`thing`** (`rate`) : la chose qu'on cote.
- **`bg` / `dark`** : le fond de l'écran (dégradé ou couleur CSS) et si l'encre doit être **claire** (`dark:true`, fond sombre) ou **foncée** (`dark:false`). Le bouton « Suivant » s'ajuste tout seul pour rester lisible.
- **`plabel`** : l'étiquette utilisée dans le profil final (ligne « plabel → réponse »).
- **`options`** (`split`/`pick`/`rate`/`wyr`/`binary`) : chaque choix a un `label` et une `color` (hex) — c'est cette couleur qui inonde l'écran à la réponse. `pick` ajoute `icon` (SVG maison) + `desc`; `wyr`/`binary` ajoutent une `sub` (sous-ligne). *(`flag` n'a pas d'`options` : c'est toujours red/green.)*
- **`tier`** : `items` = les trucs à classer (on les glisse dans S→F). **`fmk`** : `targets` = les 3 cibles (Date / Marry / Kill). **`spectrum`** : `poles` (2) + `zones` (les crans, du haut vers le bas). **`text`** : une réponse de 3 mots max (`placeholder`, `color`).

Les bacs (`BACS`), les années (`ANNEES`), les tiers (`TIERS`) et les verdicts (`FMK`) sont dans des constantes juste au-dessus, même idée. Change le texte, pousse sur `main`, et GitHub Pages se met à jour tout seul.

> ⚠️ L'URL ci-dessus dépend du nom du dépôt. S'il est **renommé** ou **transféré**, l'URL change — et tout code QR qui l'encode doit être **régénéré**.

## Technique

Page statique (HTML/CSS/JS), **un seul fichier**, zéro dépendance sauf les polices Google (Bricolage Grotesque, IBM Plex Mono — les mêmes que les frères). **Identité propre** : chaude et vibrante — accueil « plein feu » (tout l'écran en dégradé, flamme + mot en blanc), papier crème dans le jeu, **iconographie maison en SVG** (la flamme = le motif de l'app, avec dégradés) plutôt que des emojis, et **chaque format dans son propre monde de couleur** — pas le thème bleu roi de The Bluff Game. Tout l'état (personnage, réponses, position) vit dans `localStorage` sous une clé versionnée (`cia-hottakes-v3`), enveloppé dans des `try/catch` — si le stockage est bloqué, le jeu reste jouable, sans la sauvegarde. Mobile-first, `100dvh`, encoches (*safe-area*) respectées, gros boutons, glisser-déposer et swipe au pointeur (marchent au doigt comme à la souris), utilisable d'une main dans une salle bruyante, `prefers-reduced-motion` honoré. Aucun analytics, aucun tracker, aucune donnée personnelle ne quitte le téléphone. Hébergée sur GitHub Pages depuis `main`.
