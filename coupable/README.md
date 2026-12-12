# Coupable! 🔴

Manette de vote pour téléphone — le jeu de présentation des leaders du **Souper d'accueil du CIA** (Club d'Intelligence Artificielle, Université Laval).

**Page en ligne : https://ulyssegagne.github.io/cia-souper-accueil/coupable/**

> Un des trois jeux de l'[app du souper](../README.md). Ce README vient du dépôt d'origine du jeu, `cia-coupable`, fusionné ici le 11 décembre 2026 avec tout son historique.

<img src="../qr.svg" alt="Code QR vers l'app du souper" width="240">

*Projetez ce code QR : un scan ouvre l'app du souper sur le téléphone de chaque personne, et Coupable! est à un tap.*

---

## Le jeu

1. Les leaders s'alignent en avant, chacun associé à une couleur.
2. Un **fun fact** apparaît à l'écran (« a déjà sauté en parachute »…).
3. Décompte **3… 2… 1… votez!** → chaque personne touche le leader qu'elle croit être le bon; son écran se remplit de la couleur choisie et elle le lève bien haut. Le vote est **public**.
4. Le vrai leader s'avance, prend le micro une phrase — c'est sa présentation.
5. **Qui s'est trompé s'assoit.** Dernière personne debout après tous les fun facts = gagnante.

Le téléphone ne fait que **la manette** : pas de compte, pas de serveur, aucune donnée. Tout roule localement, même hors ligne une fois la page chargée.

## Les leaders et leurs couleurs

| Prénom | Rôle | Couleur |
|---|---|---|
| Alexandrine | Finances | Orange |
| Cyrille | Présidence | Rouge |
| Nathaniel | Fondateur | Rose |
| Nezar | Logistique | Marine |
| Rana | Talents | Vert |
| Ulysse | Social | Cyan |
| Yves | Marketing | Mauve |
| Zachary | Projets | Jaune |

## Modifier la liste

Tout est dans la constante `LEADERS`, au haut du `<script>` dans [`index.html`](index.html) :

```js
const LEADERS = [
  { name:"Alexandrine", role:"Finances", color:"#f4772e" },
  // ...
];
```

Change les prénoms, rôles ou couleurs (hex), pousse sur `main`, et GitHub Pages se met à jour tout seul. Le texte noir/blanc s'ajuste automatiquement selon la couleur.

> ⚠️ Le code QR ([`qr.svg`](../qr.svg), à la racine) encode l'URL de l'app. Si le dépôt est **renommé** ou **transféré** (p. ex. vers `cia-ulaval`), l'URL change et il faut **régénérer le QR**.

## Technique

Page statique (HTML/CSS/JS), zéro dépendance sauf les polices Google (Bricolage Grotesque, IBM Plex Mono). Hébergée sur GitHub Pages depuis `main`.
