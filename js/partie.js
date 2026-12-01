/*
 * partie.js — garde la partie en cours dans l'onglet, pour la reprendre si la page se
 * recharge (écran verrouillé, batterie faible, onglet mis en veille par le téléphone).
 *
 * Ce qui est gardé : la liste des choix du joueur, rien d'autre (ni nom, ni date).
 * Où : sessionStorage, effacé à la fermeture de l'onglet. Rien n'est envoyé.
 * Si le navigateur bloque le stockage (navigation privée, navigateur intégré d'une
 * application), chaque fonction échoue sans bruit : le jeu marche, sans reprise.
 */
window.Partie = (function () {
  "use strict";

  var PREFIXE = "intervention-ia-sti2d:";

  function lire(cle) {
    try {
      var texte = window.sessionStorage.getItem(PREFIXE + cle);
      return texte === null ? null : JSON.parse(texte);
    } catch (e) {
      return null; // stockage bloqué ou contenu illisible : pas de reprise
    }
  }

  function ecrire(cle, valeur) {
    try {
      window.sessionStorage.setItem(PREFIXE + cle, JSON.stringify(valeur));
    } catch (e) {
      // stockage bloqué ou plein : la partie continue, elle ne sera pas reprise
    }
  }

  function effacer(cle) {
    try {
      window.sessionStorage.removeItem(PREFIXE + cle);
    } catch (e) {
      // stockage bloqué : il n'y a rien à effacer
    }
  }

  /* Relit une liste de choix et la rejette si elle ne correspond pas au jeu :
     estValide(choix, rang) dit si le choix fait au rang donné existe. */
  function lireChoix(cle, total, estValide) {
    var choix = lire(cle);
    if (!Array.isArray(choix) || choix.length === 0 || choix.length > total) {
      return null;
    }
    return choix.every(estValide) ? choix : null;
  }

  return { ecrire: ecrire, effacer: effacer, lireChoix: lireChoix };
})();
