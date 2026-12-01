/*
 * feux-donnees.js — les situations du jeu « Feu rouge, orange ou vert ? ».
 *
 * niveau : "interdit", "haut-risque", "transparence" ou "minimal"
 *          (niveaux du règlement européen sur l'IA, règlement (UE) 2024/1689).
 * pourquoi, apport, risque, sansIa, metier : textes de la correction.
 * nuance : facultatif, affiché tel quel (« Ça dépend… », « Exception : … »).
 */
window.FEUX_SITUATIONS = [
  {
    titre: "Le filtre anti-spam",
    situation: "Ta messagerie range automatiquement les arnaques dans « Indésirables ».",
    niveau: "minimal",
    pourquoi: "Aucun droit important n'est en jeu : le règlement n'ajoute pas d'obligation particulière.",
    apport: "Tu reçois beaucoup moins d'arnaques.",
    risque: "Un vrai message peut finir dans les indésirables : pense à vérifier le dossier.",
    sansIa: "Une liste d'expéditeurs bloqués, écrite à la main. Mais elle rate les nouvelles arnaques.",
    metier: "Spécialiste en cybersécurité"
  },
  {
    titre: "Les émotions en classe",
    situation: "Une caméra analyse le visage des élèves pendant le cours pour dire s'ils sont attentifs, stressés ou en colère.",
    niveau: "interdit",
    pourquoi: "Reconnaître les émotions des personnes à l'école ou au travail est interdit en Europe depuis février 2025.",
    apport: "Annoncé : repérer un élève qui décroche.",
    risque: "Le modèle se trompe souvent sur les émotions, et tout le monde est surveillé en permanence.",
    sansIa: "Des adultes disponibles : professeurs, CPE, infirmerie.",
    metier: "Juriste du numérique",
    nuance: "Exception : une raison médicale ou de sécurité (par exemple, détecter qu'un conducteur s'endort)."
  },
  {
    titre: "L'assistant du service client",
    situation: "Sur un site de vente, une fenêtre de discussion répond à tes questions sur ta commande.",
    niveau: "transparence",
    pourquoi: "Tu as le droit de savoir que tu parles à une machine : le site doit te le dire, sauf si c'est évident.",
    apport: "Une réponse à toute heure, sans attendre.",
    risque: "Une réponse fausse, dite avec assurance.",
    sansIa: "Une foire aux questions bien rangée, et un humain joignable pour les cas compliqués.",
    metier: "Designer d'interfaces"
  },
  {
    titre: "Le tri des candidatures",
    situation: "Pour un emploi, un logiciel lit les CV et écarte automatiquement une partie des candidats.",
    niveau: "haut-risque",
    pourquoi: "Le recrutement fait partie des usages « à haut risque » : autorisé, mais avec des données vérifiées, un contrôle humain et une documentation.",
    apport: "L'entreprise gagne du temps quand il y a des centaines de CV.",
    risque: "Le modèle apprend des anciennes embauches : il peut reproduire leurs biais (âge, sexe, quartier…).",
    sansIa: "Une grille de critères écrite à l'avance, appliquée et relue par des humains.",
    metier: "Data scientist (pour tester les biais du modèle)"
  },
  {
    titre: "Les adversaires du jeu vidéo",
    situation: "Dans un jeu vidéo, les adversaires changent de tactique selon ta façon de jouer.",
    niveau: "minimal",
    pourquoi: "C'est un divertissement, sans conséquence sur tes droits : pas d'obligation particulière.",
    apport: "Un jeu moins répétitif.",
    risque: "Faible. Attention quand même aux jeux pensés pour te faire jouer (ou payer) toujours plus.",
    sansIa: "Des comportements écrits à la main. En fait, c'est le cas dans beaucoup de jeux !",
    metier: "Développeur·se"
  },
  {
    titre: "La note de comportement",
    situation: "Une note globale est calculée à partir de ton comportement partout : réseaux sociaux, quartier, école. Elle décide si tu obtiens une bourse ou un logement.",
    niveau: "interdit",
    pourquoi: "C'est de la « notation sociale » : une note de comportement qui te pénalise dans un domaine sans rapport. Elle est interdite en Europe.",
    apport: "Aucun qui justifie le risque.",
    risque: "Être puni pour un comportement qui n'a rien à voir, sans pouvoir se défendre.",
    sansIa: "Des critères publics et précis (revenus, distance…), vérifiés par une personne.",
    metier: "Juriste du numérique",
    nuance: "Ça dépend du contexte. Des points de vie scolaire gérés dans ton lycée, ce n'est pas la même chose : toute note n'est pas interdite."
  },
  {
    titre: "La fausse photo",
    situation: "Une image générée montre une personnalité dans une situation qui n'a jamais eu lieu. Elle est publiée comme si c'était une vraie photo.",
    niveau: "transparence",
    pourquoi: "Une image ou une vidéo truquée (« deepfake ») doit être signalée comme fabriquée.",
    apport: "Créer des images sans appareil photo (pour l'art, le cinéma, l'humour).",
    risque: "Tromper le public, nuire à la personne.",
    sansIa: "Les photomontages existaient déjà : la loi sur le droit à l'image et la diffamation s'applique aussi.",
    metier: "Spécialiste en cybersécurité (pour repérer les faux)",
    nuance: "Ça dépend : pour une œuvre clairement artistique ou humoristique, l'étiquette peut être plus discrète."
  },
  {
    titre: "La correction de l'examen",
    situation: "Un logiciel corrige les copies d'un examen, et sa note décide qui est admis dans une formation.",
    niveau: "haut-risque",
    pourquoi: "L'éducation fait partie des usages « à haut risque » : admission, évaluation, surveillance des examens.",
    apport: "Des résultats rapides pour des milliers de copies.",
    risque: "Une copie originale est mal notée, et l'élève n'a pas de recours.",
    sansIa: "Deux correcteurs humains, et une commission en cas d'écart.",
    metier: "Ingénieur·e machine learning (pour mesurer les erreurs)"
  },
  {
    titre: "Bonus : la caméra de l'usine",
    situation: "Sur une chaîne de production, une caméra repère les pièces rayées et les écarte.",
    niveau: "minimal",
    pourquoi: "En général, oui : elle regarde des pièces, pas des personnes.",
    apport: "Chaque pièce est contrôlée, sans fatigue.",
    risque: "Des défauts rares, peu présents dans les données d'entraînement, passent sans être vus.",
    sansIa: "Un contrôle par échantillon fait par un humain, ou un capteur qui mesure une seule dimension.",
    metier: "Technicien·ne en instrumentation",
    nuance: "Ça dépend de l'usage : si la caméra surveille aussi le travail des salariés, ou si elle sert à la sécurité de la machine, elle passe en haut risque."
  }
];
