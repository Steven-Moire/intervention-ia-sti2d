/*
 * chef-projet-donnees.js — l'histoire du jeu « Chef de projet : la caméra de l'usine ».
 *
 * Jauges (0 à 5, plus = mieux) : qualite, budget, sobriete, confiance. Départ : 3.
 * Les effets sont des ordres de grandeur pour faire réfléchir, pas des mesures.
 *
 * etape.options[].effets   : variation de chaque jauge
 * etape.options[].drapeau  : facultatif, déclenche un événement plus tard
 * etape.options[].bilan    : phrase reprise dans le bilan final
 * EVENEMENTS               : surprises qui arrivent après une étape, selon un drapeau
 */
window.CHEF_PROJET_JAUGES = [
  { cle: "qualite", nom: "Qualité" },
  { cle: "budget", nom: "Budget" },
  { cle: "sobriete", nom: "Sobriété" },
  { cle: "confiance", nom: "Confiance" }
];

window.CHEF_PROJET_ETAPES = [
  {
    titre: "1. Le besoin",
    chaine: "Avant tout",
    texte: "Ton usine fabrique des pièces métalliques. Le chef d'atelier veut repérer automatiquement les pièces rayées. Que proposes-tu ?",
    options: [
      {
        choix: "Une caméra avec un modèle d'IA qui apprend à reconnaître les rayures.",
        effets: { qualite: 1, budget: -1 },
        consequence: "Le projet démarre. Un modèle qui apprend, il lui faudra des données.",
        bilan: "Tu as choisi l'IA dès le départ."
      },
      {
        choix: "D'abord tester une solution simple : un capteur laser et un seuil codé à la main.",
        effets: { sobriete: 1 },
        drapeau: "plan-b",
        consequence: "Les grosses rayures sont détectées, les petites passent. Le chef d'atelier veut aller plus loin : tu passes à la caméra, mais tu gardes le capteur en secours.",
        bilan: "Tu as d'abord essayé sans IA : tu sais maintenant ce que l'IA doit faire de mieux, et tu as un secours."
      }
    ]
  },
  {
    titre: "2. Les données",
    chaine: "Acquérir",
    texte: "Pour apprendre, le modèle a besoin de photos de pièces, bonnes et rayées. Où les trouves-tu ?",
    options: [
      {
        choix: "Une banque d'images publique de pièces rayées, déjà prête.",
        effets: { budget: 1 },
        drapeau: "donnees-publiques",
        consequence: "Rapide et pas cher. Mais ces pièces ne sont pas les tiennes, ni ton éclairage…",
        bilan: "Tu as pris des données toutes prêtes, qui ne ressemblaient pas à tes pièces."
      },
      {
        choix: "2 000 photos prises sur ta chaîne, jour et nuit, triées par les contrôleurs qualité.",
        effets: { qualite: 2, budget: -1, confiance: 1 },
        consequence: "Long et coûteux. Mais les contrôleurs sont associés au projet, et les photos ressemblent à la réalité.",
        bilan: "Tu as pris le temps de collecter des données qui ressemblent à ta chaîne, avec ceux qui la connaissent."
      },
      {
        choix: "2 000 photos prises sur ta chaîne, mais seulement en journée.",
        effets: { qualite: 1, budget: -1 },
        drapeau: "jour-seulement",
        consequence: "Les photos sont nettes et bien éclairées. Le modèle apprend vite.",
        bilan: "Tes données ne couvraient qu'une partie des conditions réelles (le jour)."
      }
    ]
  },
  {
    titre: "3. Où calculer ?",
    chaine: "Traiter",
    texte: "Le modèle doit analyser chaque photo en moins d'une seconde. Où tourne-t-il ?",
    options: [
      {
        choix: "Dans la caméra elle-même : un petit modèle embarqué.",
        effets: { sobriete: 2, qualite: -1, confiance: 1 },
        consequence: "Il consomme quelques watts et les images ne quittent pas l'usine. Un peu moins précis qu'un gros modèle.",
        bilan: "Ton modèle tourne dans la caméra : sobre, et les images restent dans l'usine."
      },
      {
        choix: "Sur un serveur distant, dans un centre de données : un gros modèle.",
        effets: { qualite: 1, sobriete: -2, budget: -1, confiance: -1 },
        consequence: "Très précis. Mais chaque photo part sur Internet : abonnement à payer, énergie consommée, et la chaîne s'arrête si le réseau tombe.",
        bilan: "Ton modèle tourne loin de l'usine : précis, mais gourmand et dépendant du réseau."
      }
    ]
  },
  {
    titre: "4. Le seuil d'alerte",
    chaine: "Communiquer",
    texte: "Le modèle donne une probabilité « pièce rayée ». À partir de quand écartes-tu la pièce ?",
    options: [
      {
        choix: "Strict : au moindre doute, la pièce est jetée.",
        effets: { qualite: 1, budget: -1, sobriete: -1 },
        consequence: "Aucune pièce rayée n'arrive chez le client. Mais beaucoup de bonnes pièces partent à la poubelle : des fausses alertes.",
        bilan: "Seuil strict : zéro défaut chez le client, mais de la matière gâchée."
      },
      {
        choix: "Souple : on n'écarte que les rayures évidentes.",
        effets: { budget: 1, qualite: -1, confiance: -1 },
        consequence: "Peu de gâchis. Mais quelques pièces rayées arrivent chez le client, qui se plaint : des défauts ratés.",
        bilan: "Seuil souple : peu de gâchis, mais des défauts ratés."
      },
      {
        choix: "Entre les deux : les cas douteux vont dans un bac, et un humain tranche.",
        effets: { qualite: 1, budget: -1, confiance: 1 },
        consequence: "Moins d'erreurs dans les deux sens. Mais il faut payer quelqu'un pour vérifier le bac.",
        bilan: "Les cas douteux sont tranchés par un humain : plus juste, mais ça coûte du temps de travail."
      }
    ]
  },
  {
    titre: "5. Les salariés dans le champ",
    chaine: "Les personnes",
    texte: "Tu remarques que la caméra filme aussi les mains et le visage des opérateurs qui passent près de la chaîne. Que fais-tu ?",
    options: [
      {
        choix: "Rien : ce n'est pas le but de la caméra.",
        effets: { confiance: -2, budget: -1 },
        consequence: "Les salariés découvrent qu'ils sont filmés. Inquiétude, et le RGPD oblige à les informer : le projet est suspendu le temps de régulariser.",
        bilan: "Les salariés ont été filmés sans le savoir : projet suspendu, confiance abîmée."
      },
      {
        choix: "Recadrer la caméra sur les pièces, flouter le reste, et informer les salariés.",
        effets: { confiance: 2, budget: -1 },
        consequence: "Un peu de travail en plus. Les opérateurs savent ce que fait la caméra, et ce qu'elle ne fait pas.",
        bilan: "Tu as protégé la vie privée des salariés et tu les as informés."
      },
      {
        choix: "En profiter pour mesurer la vitesse de chaque opérateur.",
        effets: { confiance: -2, budget: -1 },
        consequence: "Surveiller le travail des salariés avec une IA, c'est un usage « à haut risque » pour le règlement européen : obligations lourdes, et confiance perdue. Ce n'était pas le projet !",
        bilan: "Ta caméra est devenue un outil de surveillance des salariés : un autre projet, beaucoup plus encadré."
      }
    ]
  },
  {
    titre: "6. Et après ?",
    chaine: "Dans la durée",
    texte: "Le système tourne. Les pièces changent un peu, l'objectif de la caméra s'encrasse. Qui s'en occupe ?",
    options: [
      {
        choix: "Personne : il marche, on le laisse tourner.",
        effets: { budget: 1, qualite: -2 },
        consequence: "Au bout de quelques mois, les erreurs augmentent sans que personne ne le remarque.",
        bilan: "Personne ne surveille le système : ses erreurs augmentent en silence."
      },
      {
        choix: "Un technicien vérifie les erreurs chaque mois et réentraîne le modèle avec de nouvelles photos.",
        effets: { qualite: 1, budget: -1, sobriete: -1 },
        consequence: "Le modèle reste bon. Chaque nouvel entraînement consomme de l'énergie et du temps.",
        bilan: "Un technicien entretient le modèle : il reste fiable, pour un coût régulier."
      },
      {
        choix: "Les opérateurs signalent une erreur d'un bouton, et un technicien fait le point chaque mois.",
        effets: { qualite: 1, confiance: 1, budget: -2 },
        consequence: "Ceux qui voient les pièces tous les jours améliorent le système. Mais ça demande du temps à tout le monde.",
        bilan: "Les opérateurs participent à l'amélioration : fiable et accepté, mais coûteux."
      }
    ]
  }
];

window.CHEF_PROJET_EVENEMENTS = [
  {
    apresEtape: 4,
    siDrapeau: "donnees-publiques",
    titre: "Surprise : la première semaine",
    texte: "En production, le modèle se trompe sur une pièce sur dix. Les photos de la banque publique ne ressemblaient pas à tes pièces : il a appris autre chose que ta réalité.",
    effets: { qualite: -2 },
    bilan: "Les données toutes prêtes se sont payées en production : un modèle n'est bon que sur ce qui ressemble à ses données."
  },
  {
    apresEtape: 4,
    siDrapeau: "jour-seulement",
    titre: "Surprise : l'équipe de nuit",
    texte: "Sous les néons de nuit, le modèle voit des rayures partout. Il n'a jamais vu ces conditions pendant son entraînement.",
    effets: { qualite: -2, confiance: -1 },
    bilan: "Le modèle a raté la nuit, qu'il n'avait jamais vue : il faut des données qui couvrent toutes les conditions réelles."
  },
  {
    apresEtape: 6,
    siDrapeau: "plan-b",
    titre: "Bonne nouvelle : le secours",
    texte: "Un jour, la caméra tombe en panne. Le capteur laser du début prend le relais : la chaîne continue, avec un contrôle plus simple.",
    effets: { confiance: 1 },
    bilan: "Ta solution sans IA du début a servi de secours."
  }
];

/* Question ouverte du bilan, selon la jauge la plus basse. */
window.CHEF_PROJET_QUESTIONS = {
  qualite: "Ta caméra laisse passer ou invente des défauts. Qu'est-ce qui aurait le plus amélioré ses résultats : les données, le seuil, ou l'entretien ?",
  budget: "Ton projet coûte cher. Quelle dépense garderais-tu à tout prix, et laquelle pourrais-tu réduire ?",
  sobriete: "Ton système consomme beaucoup. Où pourrais-tu économiser de l'énergie sans trop perdre en qualité ?",
  confiance: "Les salariés ou les clients ne font pas confiance à ta caméra. Comment les associer au projet dès le début ?"
};
