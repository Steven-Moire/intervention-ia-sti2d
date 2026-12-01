/*
 * feux.js — logique du jeu « Feu rouge, orange ou vert ? ».
 * Tout se passe dans le navigateur : aucun serveur, aucun envoi. La partie en cours est
 * gardée dans l'onglet pour être reprise (voir partie.js), effacée à sa fermeture.
 */
(function () {
  "use strict";

  var NIVEAUX = {
    "interdit": "⛔ Interdit",
    "haut-risque": "⚠️ Haut risque, très encadré",
    "transparence": "💬 Transparence obligatoire",
    "minimal": "✅ Pas d'obligation particulière"
  };
  var NE_SAIS_PAS = "ne-sais-pas";

  var CLE = "feux";

  var etat = nouvelEtat();

  function nouvelEtat() {
    return { index: 0, score: 0, reponses: [], choix: [] };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function situations() {
    return window.FEUX_SITUATIONS || [];
  }

  function montrerEcran(id) {
    ["ecran-accueil", "ecran-question", "ecran-fin"].forEach(function (e) {
      $(e).hidden = e !== id;
    });
  }

  function afficherQuestion() {
    var liste = situations();
    var s = liste[etat.index];
    $("question-numero").textContent = etat.index + 1 + " / " + liste.length;
    $("question-score").textContent = "Score : " + etat.score;
    $("barre-quiz").style.width = (etat.index / liste.length) * 100 + "%";
    $("question-titre").textContent = s.titre;
    $("question-detail").textContent = s.situation;
    $("correction").hidden = true;
    document.querySelectorAll("#choix button").forEach(function (b) {
      b.disabled = false;
      b.classList.remove("juste", "faux");
    });
    montrerEcran("ecran-question");
    $("question-titre").focus();
  }

  function remplirCorrection(s, choix) {
    var correct = choix === s.niveau;
    var verdict = $("correction-verdict");
    if (choix === NE_SAIS_PAS) {
      verdict.textContent = "Voici la réponse :";
      verdict.className = "verdict";
    } else {
      verdict.textContent = correct ? "Bien vu !" : "Pas tout à fait…";
      verdict.className = "verdict " + (correct ? "juste" : "faux");
    }
    $("correction-niveau").textContent = NIVEAUX[s.niveau];
    $("correction-niveau").className = "badge niveau-" + s.niveau;
    $("correction-pourquoi").textContent = s.pourquoi;
    $("correction-apport").textContent = s.apport;
    $("correction-risque").textContent = s.risque;
    $("correction-sans-ia").textContent = s.sansIa;
    $("correction-metier").textContent = s.metier;
    var nuance = $("correction-nuance");
    nuance.hidden = !s.nuance;
    nuance.textContent = s.nuance || "";
  }

  /* Met à jour le score et garde le choix, sans toucher à l'affichage (sert aussi à rejouer). */
  function noter(choix) {
    var s = situations()[etat.index];
    var correct = choix === s.niveau;
    if (correct) {
      etat.score += 1;
    }
    etat.reponses.push({ titre: s.titre, correct: correct, niveau: s.niveau, neSavaitPas: choix === NE_SAIS_PAS });
    etat.choix = etat.choix.concat(choix);
    window.Partie.ecrire(CLE, etat.choix);
  }

  function repondre(bouton) {
    var s = situations()[etat.index];
    var choix = bouton.getAttribute("data-reponse");
    noter(choix);

    document.querySelectorAll("#choix button").forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute("data-reponse") === s.niveau) {
        b.classList.add("juste");
      } else if (b === bouton && choix !== NE_SAIS_PAS) {
        b.classList.add("faux");
      }
    });

    $("question-score").textContent = "Score : " + etat.score;
    remplirCorrection(s, choix);
    $("bouton-suivant").textContent =
      etat.index + 1 < situations().length ? "Suivant" : "Voir mon bilan";
    $("correction").hidden = false;
    $("correction-verdict").focus();
  }

  function messageFinal(score, total) {
    var ratio = score / total;
    if (ratio >= 0.75) {
      return "Très bien ! Tu as compris l'idée : c'est l'usage qui fixe le niveau de risque, pas la technique.";
    }
    if (ratio >= 0.5) {
      return "Pas mal ! Relis les « ça dépend » : la même technique peut être banale ou interdite.";
    }
    return "C'est normal d'hésiter : même les juristes débattent de certains cas. Relis les corrections, puis rejoue.";
  }

  function afficherFin() {
    var total = situations().length;
    $("score-final").textContent = etat.score + " / " + total;
    $("message-final").textContent = messageFinal(etat.score, total);
    var recap = $("recap");
    recap.textContent = "";
    etat.reponses.forEach(function (r) {
      var li = document.createElement("li");
      li.className = r.correct ? "juste" : "faux";
      var marque = r.correct ? "✓ " : r.neSavaitPas ? "? " : "✗ ";
      li.textContent = marque + r.titre + " — " + NIVEAUX[r.niveau] + (r.neSavaitPas ? " (tu ne savais pas)" : "");
      recap.appendChild(li);
    });
    $("barre-quiz").style.width = "100%";
    montrerEcran("ecran-fin");
    $("titre-fin").focus();
  }

  function suivant() {
    etat.index += 1;
    if (etat.index < situations().length) {
      afficherQuestion();
    } else {
      afficherFin();
    }
  }

  function commencer() {
    window.Partie.effacer(CLE);
    etat = nouvelEtat();
    afficherQuestion();
  }

  function boutonChoix(choix) {
    return document.querySelector('#choix button[data-reponse="' + choix + '"]');
  }

  function partieGardee() {
    return window.Partie.lireChoix(CLE, situations().length, function (choix) {
      return typeof choix === "string" && boutonChoix(choix) !== null;
    });
  }

  /* Rejoue les choix gardés, puis réaffiche la dernière situation avec sa correction. */
  function reprendre() {
    var choix = partieGardee();
    if (!choix) {
      commencer();
      return;
    }
    etat = nouvelEtat();
    choix.slice(0, -1).forEach(function (c) {
      noter(c);
      etat.index += 1;
    });
    afficherQuestion();
    repondre(boutonChoix(choix[choix.length - 1]));
  }

  function proposerReprise() {
    var choix = partieGardee();
    if (!choix) {
      return;
    }
    $("bouton-reprendre").textContent =
      "Revenir à ma partie (" + choix.length + " / " + situations().length + ")";
    $("bouton-reprendre").hidden = false;
    $("bouton-commencer").textContent = "Nouvelle partie";
  }

  document.addEventListener("DOMContentLoaded", function () {
    ["question-titre", "correction-verdict", "titre-fin"].forEach(function (id) {
      $(id).setAttribute("tabindex", "-1");
    });
    $("bouton-commencer").addEventListener("click", commencer);
    $("bouton-reprendre").addEventListener("click", reprendre);
    $("bouton-recommencer").addEventListener("click", commencer);
    $("bouton-suivant").addEventListener("click", suivant);
    document.querySelectorAll("#choix button").forEach(function (b) {
      b.addEventListener("click", function () {
        repondre(b);
      });
    });
    proposerReprise();
    montrerEcran("ecran-accueil");
  });
})();
