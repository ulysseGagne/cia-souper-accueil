# The Bluff Game 🥸

Jeu de bluff — l'activité de présentation des projets du **Souper d'accueil du CIA** (Club d'Intelligence Artificielle, Université Laval). Adaptation maison de *Sounds Fishy*.

**Page en ligne : https://ulyssegagne.github.io/cia-souper-accueil/bluff/**

> Un des trois jeux de l'[app du souper](../README.md). Ce README vient du dépôt d'origine du jeu, `cia-bluff`, fusionné ici le 11 décembre 2026 avec tout son historique.

*À projeter en salle : chaque personne ouvre la page sur son téléphone, choisit le nombre de joueurs à sa table, puis son numéro. Le téléphone devient son écran secret pour la partie.*

---

## Les règles

Un jeu de bluff : un joueur dans le noir doit démasquer les menteurs.

### Rôles

- **IGNORANT 🧐** — ne connaît pas la réponse.
- **HONNÊTE 🤓** — connaît la vraie réponse.
- **MENTEUR 🥸** — invente une fausse réponse. (il y en a plusieurs)

### But

Le joueur IGNORANT doit identifier les MENTEURS.

### Tour de jeu

Les rôles sont assignés aléatoirement. Le joueur IGNORANT 🧐 lit la question.

Tous les autres joueurs donnent une réponse :

- Le joueur HONNÊTE 🤓 lit la réponse.
- Les joueurs MENTEURS 🥸🥸 inventent une réponse.

Le joueur IGNORANT 🧐 élimine les joueurs, un à la fois :

- S'il élimine tous les MENTEURS 🥸🥸, il gagne 1 point.
- S'il élimine le joueur HONNÊTE 🤓, tous les MENTEURS 🥸🥸 encore en jeu gagnent 1 point.

On passe au tour suivant. Les rôles sont réassignés à chaque tour.

### Exemple de tour

**Tour 1 — l'HONNÊTE survit**

Le joueur IGNORANT 🧐 lit la question : « Quel est le slogan du Club? »

Tous les autres joueurs donnent une réponse :

- « Faut que t'ailles du fun! »
- « En route vers demain! »
- « L'IA à ta portée! »

Le joueur IGNORANT 🧐 élimine les joueurs, un à la fois :

- Il élimine « En route vers demain! » → MENTEUR 🥸. Bien vu.
- Il élimine « L'IA à ta portée! » → MENTEUR 🥸. Bien vu.
- Il a éliminé tous les MENTEURS 🥸🥸 : l'IGNORANT gagne 1 point.

**Tour 2 — l'HONNÊTE tombe à mi-chemin**

Le joueur IGNORANT 🧐 lit la question : « Combien de cours d'IA faut-il pour rejoindre un projet? »

Tous les autres joueurs donnent une réponse :

- « Au moins un cours d'intro. »
- « Aucun. »
- « Les deux cours obligatoires. »

Le joueur IGNORANT 🧐 élimine les joueurs, un à la fois :

- Il élimine « Les deux cours obligatoires » → MENTEUR 🥸. Bien vu.
- Il élimine « Aucun » → HONNÊTE 🤓. Raté!
- Le MENTEUR 🥸 encore en jeu gagne 1 point.

### Fin de partie

Le plus de points l'emporte.

---

## Sur le téléphone

Page statique, locale, aucune base de données. Les rôles et les questions sont bakés selon (nb de joueurs, no du joueur, no du tour) — chaque téléphone calcule le sien, sans serveur.

Écran d'accueil → combien de joueurs → ton numéro → à chaque tour, ton téléphone affiche ton rôle :

- **IGNORANT 🧐** : voit la question.
- **HONNÊTE 🤓** : voit la réponse (à reformuler de mémoire).
- **MENTEUR 🥸** : voit un faux texte — à lui d'inventer une réponse.

Bouton « As-tu marqué? » → points → tour suivant → score final. Le score est **par téléphone**, et à la fin de chaque tour **la vraie description du projet apparaît pour tout le monde**. Une partie = les **9 projets** du CIA (9 tours).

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

L'ordre des projets = l'ordre des tours (`TOTAL_ROUNDS` = 9). Change le texte, pousse sur `main`, et GitHub Pages se met à jour tout seul.

> ⚠️ L'URL ci-dessus dépend du nom du dépôt. S'il est **renommé** ou **transféré**, l'URL change — et tout code QR qui l'encode doit être **régénéré**.

## Technique

Page statique (HTML/CSS/JS), un seul fichier, zéro dépendance sauf les polices Google (Bricolage Grotesque, IBM Plex Mono). Thème sombre volontaire — l'écran de rôle est **discret par défaut** pour ne pas trahir les rôles par la lueur du téléphone (bascule « plein écran couleur » dans les réglages ⚙). Hébergée sur GitHub Pages depuis `main`.
