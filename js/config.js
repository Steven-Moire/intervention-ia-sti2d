/*
 * config.js — SEUL fichier à modifier pour les liens externes.
 *
 * - Remplace chaque "TODO_URL" par la vraie adresse (https://...).
 * - Les entrées avec "base" + "chemin" sont calculées : adresse de "base" + "/" + chemin.
 * - Après modification, régénère les QR codes :  python scripts/generate_qr.py
 * - Puis vérifie :                                python scripts/check_links.py
 *
 * Format volontairement simple (une entrée par bloc, guillemets doubles) :
 * scripts/generate_qr.py et scripts/check_links.py le lisent aussi.
 * Pour qu'ils le lisent sans erreur, dans window.LIENS :
 * - clé en minuscules, chiffres et tirets : "ma-cle": { ... } ;
 * - chaque entrée a soit url, soit base + chemin (base = une autre clé) ;
 * - pas de guillemet double dans un texte, même échappé (\") : écrire « » ;
 * - pas de commentaire à l'intérieur d'une entrée ;
 * - window.LIENS reste le dernier objet du fichier ;
 * - noms de champs en minuscules sans tiret bas (label, url, base, chemin, credit).
 * Une entrée mal formée arrête les scripts avec un message, elle n'est jamais ignorée.
 */
window.INTERVENTION = {
  intervenant: "Steven-Moire",
  role: "Ingénieur en intelligence artificielle, ancien enseignant"
};

window.LIENS = {
  "site": {
    label: "Cette présentation en ligne (GitHub Pages)",
    url: "https://steven-moire.github.io/intervention-ia-sti2d/",
    credit: ""
  },
  "depot": {
    label: "Le dépôt GitHub du projet",
    url: "https://github.com/Steven-Moire/intervention-ia-sti2d",
    credit: ""
  },
  "quiz": {
    label: "Activité « IA ou pas IA ? »",
    base: "site",
    chemin: "activites/ia-ou-pas-ia.html",
    credit: ""
  },
  "parcours-complet": {
    label: "Parcours complet de la présentation (en autonomie)",
    base: "site",
    chemin: "?parcours=complet",
    credit: ""
  },
  "aller-plus-loin": {
    label: "Pour aller plus loin (facultatif)",
    base: "depot",
    chemin: "tree/main/docs/aller-plus-loin",
    credit: ""
  },
  "mentimeter": {
    label: "Sondage Mentimeter",
    url: "https://www.menti.com/al9xum19gsw1",
    credit: "Mentimeter"
  },
  "kahoot": {
    label: "Quiz Kahoot de fin de séance",
    url: "https://kahoot.it/",
    credit: "Kahoot!"
  },
  "quick-draw": {
    label: "Quick, Draw!",
    url: "https://quickdraw.withgoogle.com/",
    credit: "Google Creative Lab et Data Arts Team"
  },
  "teachable-machine": {
    label: "Teachable Machine",
    url: "https://teachablemachine.withgoogle.com/",
    credit: "Google Creative Lab"
  },
  "cnn-explainer": {
    label: "CNN Explainer",
    url: "https://poloclub.github.io/cnn-explainer/",
    credit: "Polo Club of Data Science, Georgia Tech"
  },
  "tensorflow-playground": {
    label: "TensorFlow Playground",
    url: "https://playground.tensorflow.org/#dataset=circle&networkShape=&activation=tanh&learningRate=0.03&noise=0&x=true&y=true",
    credit: "Daniel Smilkov, Shan Carter (projet TensorFlow)"
  },
  "tensorflow-playground-demo": {
    label: "TensorFlow Playground (démo en classe, réglages techniques masqués)",
    url: "https://playground.tensorflow.org/#dataset=circle&networkShape=&activation=tanh&learningRate=0.03&noise=0&x=true&y=true&learningRate_hide=true&activation_hide=true&regularization_hide=true&regularizationRate_hide=true&batchSize_hide=true&percTrainData_hide=true&noise_hide=true&problem_hide=true&dataset_hide=true&discretize_hide=true&showTestData_hide=true&xTimesY_hide=true&xSquared_hide=true&ySquared_hide=true&cosX_hide=true&sinX_hide=true&cosY_hide=true&sinY_hide=true&hideText=true",
    credit: "Daniel Smilkov, Shan Carter (projet TensorFlow)"
  },
  "visualisation-3d-mnist": {
    label: "Réseau de neurones en 3D (chiffres MNIST)",
    url: "https://adamharley.com/nn_vis/cnn/3d.html",
    credit: "Adam W. Harley"
  },
  "source-turing": {
    label: "Turing, « Computing Machinery and Intelligence », revue Mind, 1950",
    url: "https://doi.org/10.1093/mind/LIX.236.433",
    credit: "Alan Turing"
  },
  "source-dartmouth": {
    label: "Proposition du projet de Dartmouth sur l'intelligence artificielle, 1955 (rééditée dans AI Magazine, 2006)",
    url: "https://ojs.aaai.org/index.php/aimagazine/article/view/1904",
    credit: "J. McCarthy, M. Minsky, N. Rochester, C. Shannon"
  },
  "source-gardner": {
    label: "Théorie des intelligences multiples (résumé Wikipédia)",
    url: "https://fr.wikipedia.org/wiki/Th%C3%A9orie_des_intelligences_multiples",
    credit: "Contributeurs de Wikipédia"
  },
  "source-deep-blue": {
    label: "IBM, histoire de Deep Blue",
    url: "https://www.ibm.com/history/deep-blue",
    credit: "IBM"
  },
  "source-alexnet": {
    label: "Krizhevsky, Sutskever, Hinton, « ImageNet Classification with Deep Convolutional Neural Networks », NeurIPS 2012",
    url: "https://papers.nips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html",
    credit: "A. Krizhevsky, I. Sutskever, G. Hinton"
  },
  "source-quick-draw-donnees": {
    label: "Données de Quick, Draw! (licence CC BY 4.0)",
    url: "https://github.com/googlecreativelab/quickdraw-dataset",
    credit: "Google Creative Lab"
  },
  "source-anaconda-2020": {
    label: "Anaconda, « 2020 State of Data Science »",
    url: "https://know.anaconda.com/rs/387-XNW-688/images/Anaconda-SODS-Report-2020-Final.pdf",
    credit: "Anaconda"
  },
  "source-anaconda-2022": {
    label: "Anaconda, « 2022 State of Data Science Report »",
    url: "https://know.anaconda.com/rs/387-XNW-688/images/ANA_2022SODSReport.pdf",
    credit: "Anaconda"
  },
  "source-aie": {
    label: "Agence internationale de l'énergie, « Energy and AI », 2025",
    url: "https://www.iea.org/reports/energy-and-ai",
    credit: "Agence internationale de l'énergie"
  },
  "source-rgpd": {
    label: "Règlement (UE) 2016/679 (RGPD)",
    url: "https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=fr",
    credit: "Union européenne"
  },
  "source-reglement-ia": {
    label: "Règlement (UE) 2024/1689 sur l'intelligence artificielle",
    url: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj?locale=fr",
    credit: "Union européenne"
  }
};
