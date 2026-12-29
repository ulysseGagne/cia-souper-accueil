/* Tout ce qui se lit. La page dit « vous », les gens se disent « tu ».
   Jamais un mot qui suppose le genre de la personne qui joue. */
const fr = s => s.replace(/'/g, '’').replace(/ ([:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const PLACES = ['maelle', 'ousmane', 'adele', 'leandre', 'salma']; // de gauche à droite
const TOUR = ['ousmane', 'adele', 'leandre', 'maelle', 'salma']; // l'ordre où ils répondent

const M1 = {
  role: 'Vous bluffez.', q: "Le Club d'IA a un projet avec des caribous. Pour faire quoi?", aide: "Choisissez un mensonge.\nLa table décide d'y croire ou non.",
  choix: [
    { dit: 'Traduire leurs cris.', echo: ['Traduire leurs cris?!', 'Des cris de caribou!'], votes: {
      ousmane: [1, "J'arrive de Dakar. Ici, je m'attends à tout."], adele: [0, "J'étudie en droit. T'as des preuves?"], leandre: [1, "Moi, j'y crois. C'est ma première phrase de la soirée."],
      maelle: [0, 'Je viens de Sept-Îles. Un caribou, ça ne crie presque pas.'], salma: [1, 'Ma grand-mère triche aux cartes. Toi, je te crois.'] } },
    { dit: 'Leur apprendre à éviter les autos.', echo: ['Éviter les autos?!', 'Une école pour caribous!'], votes: {
      ousmane: [1, "À Dakar, les moutons savent déjà. J'y crois."], adele: [1, "J'étudie en droit. Aucune objection."], leandre: [1, "J'aime l'idée. C'est ma première phrase de la soirée."],
      maelle: [1, 'Je viens de Sept-Îles. Enfin!'], salma: [0, 'Ma grand-mère triche aux cartes. Je te vois venir.'] } },
    { dit: 'Livrer le courrier dans le Nord.', echo: ['Livrer le courrier?!', 'Des caribous facteurs!'], votes: {
      ousmane: [1, "À Dakar, j'aurais dit non. Ici, j'y crois."], adele: [0, "J'étudie en droit. Objection."], leandre: [1, 'Ça explique les délais. Première phrase de ma soirée.'],
      maelle: [0, "Je viens de Sept-Îles. Mon facteur s'appelle Guy."], salma: [0, 'Ma grand-mère triche aux cartes. Et elle ment mieux.'] } },
  ],
  vrai: "Des caribous de la Côte-Nord portent une caméra au cou. Une IA apprend à reconnaître ce qu'ils font.",
  suite: [['maelle', "La Côte-Nord? C'est chez nous!", 'ousmane'], ['ousmane', 'Raconte.', 'maelle']],
};

const M2 = {
  role: 'À leur tour.', q: 'Le club a aussi un projet avec des drones. Pour faire quoi?', aide: 'Deux mentent.\nTouchez la personne qui dit vrai.',
  vrai: 'Jouer au laser tag.', faux: ['Livrer de la poutine.', 'Réveiller ceux qui dorment en classe.'],
  bon: 'Bien vu.', rate: 'Raté.', fait: 'Le club lance une compétition de laser tag entre drones.',
  /* la personne qui vous a eu, ou celle que vous n'avez pas crue */
  gagne: { maelle: 'Sept-Îles : 1. Toi : 0.', ousmane: 'Dakar : 1. Toi : 0.', adele: 'Affaire classée.', salma: 'Ma grand-mère va être fière.' },
  perd: { maelle: 'Ça paraissait tant que ça?', ousmane: 'Ça paraissait tant que ça?', adele: 'Je plaide coupable.', salma: 'Ne dis rien à ma grand-mère.' },
  suite: [['salma', 'Ma grand-mère battrait les drones.', 'adele'], ['adele', 'Présente-la-moi.', 'salma']],
};

const M3 = {
  role: 'Cette fois, dites vrai.', q: 'Un jeu vidéo du club se joue sans les mains. Avec quoi?', aide: 'Trois façons de le dire.\nConvainquez la table.',
  choix: [
    { dit: 'Avec la pensée.', leandre: [0, 'Deuxième phrase de la soirée : non.'] },
    { dit: 'Avec la pensée. Pour vrai.', leandre: [0, 'Deuxième phrase : « pour vrai », ça sonne faux.'] },
    { dit: 'Avec les ondes du cerveau.', leandre: [1, "Deuxième phrase : des ondes? Là, j'y crois."] },
  ],
  /* qui a cru le mensonge ne croit plus la vérité ; qui ne l'a pas cru la croit. Léandre, lui, juge les mots choisis. */
  votes: {
    ousmane: ['Ah non. Pas deux fois.'], adele: ['Récidive.', "Cette fois, j'accepte ton témoignage."],
    maelle: ["J'ai appelé ma mère pour les caribous. Non.", "Ça, ça ne s'invente pas. J'y crois."], salma: ["Ma grand-mère non plus, je ne la crois qu'une fois.", "Tu rougis quand tu mens. Là, non. J'y crois."],
  },
  vrai: "Une IA lit les ondes du cerveau et fait voler un oiseau à l'écran. C'était vrai.",
  suite: [['leandre', "Troisième phrase : on s'inscrit ensemble?", 'adele']],
};

const SALLE = ['Pour vrai?', 'Ha ha!', 'Moi aussi!', 'Jamais!', "Tu viens d'où?", 'Encore une!', 'Je le savais!', 'Avec la pensée?!', 'Des drones?!', 'Raconte!', "Moi, j'y ai cru.", "On s'inscrit?", 'Attends, quoi?', "J'en ai une autre!"];
const NB = ['aucune', 'une seule', 'deux', 'trois', 'quatre', 'cinq'];
const vousCroient = n => ['Personne ne vous croit.', 'Une seule personne vous croit.', 'Deux sur cinq vous croient.', 'Trois sur cinq vous croient.', 'Quatre sur cinq vous croient.', 'Toute la table vous croit.'][n];
const FIN = {
  quand: s => s < 100 ? 'Il y a une minute' : s < 160 ? 'Il y a deux minutes' : s < 400 ? 'Il y a quelques minutes' : 'Au début',
  vous: (n, m) => [`Votre mensonge a convaincu ${NB[n]} ${n > 1 ? 'personnes' : 'personne'}.`, `La vérité, ${NB[m]}${n === m ? ' aussi' : ''}.`],
};
