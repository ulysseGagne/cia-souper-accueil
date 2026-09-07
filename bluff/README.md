# Fishy 🐟

Jeu de bluff sur téléphone — l'activité de présentation des projets du **Souper d'accueil du CIA** (Club d'Intelligence Artificielle, Université Laval). Adaptation maison de *Sounds Fishy*.

**Page en ligne : https://ulyssegagne.github.io/cia-fishy/**

*À projeter en salle : chaque personne ouvre la page sur son téléphone, choisit le nombre de joueurs à sa table, puis son numéro. Le téléphone devient son écran secret pour la partie.*

---

## Le jeu

On joue par tables de **5, 6 ou 7**. Chaque partie = **9 tours**, un par projet du CIA. À chaque tour, les téléphones distribuent trois rôles :

- **🧐 IGNORANT** — dans le noir. Il lit la question à voix haute (« Qu'est-ce que le projet *NavFlow*? »), écoute les réponses, puis élimine les menteurs un par un.
- **🤓 HONNÊTE** — un seul par tour. Son écran lui souffle la vraie réponse; il la **reformule de mémoire**, sans lire.
- **🥸 MENTEUR** — tous les autres. Ils font comme s'ils lisaient la vraie réponse… qu'ils inventent de façon crédible, sans se faire démasquer.

**Points :** un menteur marque si l'IGNORANT élimine l'HONNÊTE alors que lui est encore en jeu. L'IGNORANT vise à démasquer tous les menteurs. L'HONNÊTE ne marque pas. Le score est **par téléphone**, affiché après chaque tour — et à la fin du tour, **la vraie description du projet apparaît pour tout le monde**.

Les rôles tournent de façon **déterministe** : chaque téléphone calcule le sien tout seul à partir du nombre de joueurs, de son numéro et du tour. L'IGNORANT passe de 1 → 2 → 3… et chaque personne est garantie d'être HONNÊTE au moins une fois par fenêtre de N+1 tours — impossible à prédire d'un coup d'œil.

Le téléphone ne fait que **l'écran de rôle** : pas de compte, pas de serveur, aucune donnée. Tout roule localement, même hors ligne une fois la page chargée. La partie en cours se sauvegarde sur l'appareil (reprise automatique).

## Modifier les projets

Tout est dans la constante `PROJECTS`, au haut du `<script>` dans [`index.html`](index.html) :

```js
const PROJECTS = [
  { emoji:"🚦", name:"NavFlow",
    answer:`…ce que l'HONNÊTE reformule de mémoire (naturel à l'oral)`,
    reveal:`…la vraie description, montrée à tout le monde en fin de tour` },
  // …
];
```

- `answer` = la version courte que l'HONNÊTE dit dans ses mots.
- `reveal` = la vraie description, affichée à tous quand le tour se termine.

L'ordre des projets = l'ordre des tours. Il y a **9 projets = 9 tours** (`TOTAL_ROUNDS`). Change le texte, pousse sur `main`, et GitHub Pages se met à jour tout seul.

> ⚠️ L'URL ci-dessus dépend du nom du dépôt. S'il est **renommé** ou **transféré**, l'URL change — et tout code QR qui l'encode doit être **régénéré**.

## Technique

Page statique (HTML/CSS/JS), un seul fichier, zéro dépendance sauf les polices Google (Bricolage Grotesque, IBM Plex Mono). Thème sombre volontaire — l'écran de rôle est **discret par défaut** pour ne pas trahir les rôles par la lueur du téléphone (bascule « plein écran couleur » dans les réglages ⚙). Hébergée sur GitHub Pages depuis `main`.
