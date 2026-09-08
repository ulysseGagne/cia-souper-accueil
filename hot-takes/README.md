# Hot Takes 🔥

*Profile-card speed dating* — l'activité de présentation des **membres** au **Souper d'accueil du CIA** (Club d'Intelligence Artificielle, Université Laval). Le 3e petit frère de [Fishy](https://ulyssegagne.github.io/cia-fishy/) (les projets) et [À qui le fun fact?](https://ulyssegagne.github.io/cia-paddle/) (les leaders).

**Page en ligne : https://ulyssegagne.github.io/cia-hot-takes/**

*À projeter en salle : chaque personne ouvre la page sur son téléphone, crée son personnage, puis répond à une question par ronde. À chaque rotation de tablée, une nouvelle question, une nouvelle discussion.*

---

## Le jeu

Les membres se présentent… en se **jugeant** un peu. Chaque ronde, une question rapide apparaît sur ton téléphone — **binaire, pick-one, tier, spectre, FMK** — presque zéro écriture. Tu **tapes** ta réponse : elle s'affiche en **gros et en couleur**, assez pour se lire de l'autre bord de la table.

Mais le tap n'est qu'un prétexte. La vraie game, c'est les 5 minutes de **« attends, pourquoi t'as pris ça?! »** qui suivent. Toutes les questions portent un costume IA/CS (c'est le club), mais le sujet, c'est **toujours la personne** en face.

À la fin, l'app assemble toutes tes réponses en un **profil** que tu copies-colles dans le fil Discord. La salle se retrouve avec un mur de mini-profils de tout le monde qui était là.

> Les deux règles d'or de chaque question : **le pourquoi est le payload**, et **c'est la personne, pas le sujet**. (Détails dans [`questions.md`](questions.md).)

## Comment jouer

1. **Crée ton personnage** — *pick your fighter* : ton prénom, ton bac (ta faction), ton année (ton niveau). C'est le seul écran où on écrit.
2. **Réponds à la question courante** — un tap suffit. Ta réponse s'affiche en grand : pose le téléphone à plat, la table la lit.
3. **Jase.** Demande « pourquoi? » à ton voisin. C'est là que ça se passe.
4. **Question suivante →** quand t'es prêt. (La rotation des *personnes* dans la salle, c'est l'hôte qui la gère, pas l'app.)
5. **À la fin → « Copier mon profil »** et colle-le dans le fil Discord.

Le prénom reste épinglé en haut de chaque carte — comme ça, un nouveau voisin de table sait toujours qui il regarde. Les questions passées restent accessibles (« ← précédent »), mais volontairement discrètes : 80 % de l'attention reste sur la question courante.

Le téléphone ne fait que **ta carte** : pas de compte, pas de serveur, aucune donnée qui sort. Tout roule localement, même hors ligne une fois la page chargée. La seule « donnée partagée », c'est ton profil que **tu** choisis de copier.

## Les formats

Au moins une question de chaque, bakées dans l'app (le reste de la banque est dans [`questions.md`](questions.md)) :

| Format | Exemple |
|---|---|
| This or that | *Bouba ou Kiki?* |
| Smash or pass | *Laisser une IA écrire ton code au complet.* |
| Red flag / green flag | *Utiliser l'IA pour répondre aux messages de ta mère.* |
| Tu préfères | *Coder sans Internet, ou sans IA?* |
| Spectrum | *Technosolutionniste ←→ catastrophiste* |
| Tier list | *Ton bac dans une apocalypse de zombies : quel tier?* |
| FMK | *🔥 Smash · 💍 Marie · ☠️ Tue : Clippy, ChatGPT, le prof qui interdit l'IA.* |
| Surcoté / sous-coté | *Le « prompt engineering ».* |
| We're so back / it's over | *Le marché de l'emploi en info dans 5 ans.* |
| Pick your fighter | *Quelle créature d'entraînement es-tu?* |
| Ouverture ≤ 3 mots | *Pourquoi es-tu ici ce soir?* |

## Modifier les questions

Tout est dans la constante `QUESTIONS`, au haut du `<script>` dans [`index.html`](index.html). L'**ordre de la liste = l'ordre de jeu**. Chaque entrée déclare son `format`, et le moteur choisit le bon rendu :

```js
const QUESTIONS = [
  {
    id:"bouba-kiki", format:"binary", eyebrow:"This or that",
    text:"Bouba ou Kiki?", hint:"Aucune logique. Ton instinct, c'est tout.",
    plabel:"Bouba/Kiki",
    options:[
      { key:"bouba", label:"Bouba", emoji:"🫧", color:"#8b5cf6" },
      { key:"kiki",  label:"Kiki",  emoji:"⚡", color:"#f2c018" },
    ],
  },
  // …
];
```

- `format` : `binary` · `pick` · `tier` · `fmk` · `spectrum` · `text`.
- `eyebrow` : le petit label au-dessus de la question. `text` : la question. `hint` : la ligne fine (optionnelle).
- `plabel` : l'étiquette utilisée dans le profil final.
- `options` (binary/pick) : chaque choix a un `label`, un `emoji` et une `color` (hex) — c'est la couleur qui inonde l'écran quand on répond. Le texte noir/blanc s'ajuste tout seul.
- `spectrum` : deux `poles` + cinq `zones` (les libellés de position). `fmk` : trois `targets`. `text` : une réponse de 3 mots max.
- Les gabarits `{bac}` et `{annee}` dans un `text` sont remplacés par le personnage (ex. la tier list du bac).

Les factions (`BACS`) et les niveaux (`ANNEES`) de la création de personnage sont juste au-dessus, même format. Change le texte, pousse sur `main`, et GitHub Pages se met à jour tout seul.

> ⚠️ L'URL ci-dessus dépend du nom du dépôt. S'il est **renommé** ou **transféré**, l'URL change — et tout code QR qui l'encode doit être **régénéré**.

## Technique

Page statique (HTML/CSS/JS), **un seul fichier**, zéro dépendance sauf les polices Google (Bricolage Grotesque, IBM Plex Mono). Même palette et même thème sombre que Fishy. Tout l'état (personnage, réponses, position) vit dans `localStorage` sous une clé versionnée (`cia-hottakes-v1`), enveloppé dans des `try/catch` — si le stockage est bloqué, le jeu reste jouable, sans la sauvegarde. Mobile-first, `100dvh`, encoches (*safe-area*) respectées, gros boutons, utilisable d'une main dans une salle sombre et bruyante, `prefers-reduced-motion` honoré. Aucun analytics, aucun tracker, aucune donnée personnelle ne quitte le téléphone. Hébergée sur GitHub Pages depuis `main`.
