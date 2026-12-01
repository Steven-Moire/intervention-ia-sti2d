/*
 * chef-projet.js — logique du jeu « Chef de projet : la caméra de l'usine ».
 * Tout se passe dans le navigateur : aucun serveur, aucun envoi. La partie en cours est
 * gardée dans l'onglet pour être reprise (voir partie.js), effacée à sa fermeture.
 */
(function () {
  "use strict";

  var DEPART = 3;
  var MAX = 5;
  var CLE = "chef-projet";

  var etat = null;

  function $(id) {
    return document.getElementById(id);
  }

  function jauges() {
    return window.CHEF_PROJET_JAUGES || [];
  }

  function etapes() {
    return window.CHEF_PROJET_ETAPES || [];
  }

  function etatInitial() {
    var valeurs = {};
    jauges().forEach(function (j) {
      valeurs[j.cle] = DEPART;
    });
    return { index: 0, valeurs: valeurs, drapeaux: [], bilans: [], evenementsEnAttente: [], choix: [] };
  }

  function montrerEcran(id) {
    ["ecran-accueil", "ecran-etape", "ecran-bilan"].forEach(function (e) {
      $(e).hidden = e !== id;
    });
  }

  function borner(v) {
    return Math.max(0, Math.min(MAX, v));
  }

  function appliquer(effets) {
    var copie = Object.assign({}, etat.valeurs);
    Object.keys(effets).forEach(function (cle) {
      copie[cle] = borner(copie[cle] + effets[cle]);
    });
    etat.valeurs = copie;
  }

  function points(v) {
    return "●".repeat(v) + "○".repeat(MAX - v);
  }

  function afficherJauges(liste) {
    liste.textContent = "";
    jauges().forEach(function (j) {
      var v = etat.valeurs[j.cle];
      var li = document.createElement("li");
      var nom = document.createElement("span");
      nom.textContent = j.nom;
      var valeur = document.createElement("span");
      valeur.className = "jauge-valeur";
      var symboles = document.createElement("span");
      symboles.setAttribute("aria-hidden", "true");
      symboles.textContent = points(v) + " ";
      valeur.appendChild(symboles);
      valeur.appendChild(document.createTextNode(v + "/" + MAX));
      li.appendChild(nom);
      li.appendChild(valeur);
      liste.appendChild(li);
    });
  }

  function texteEffet(prevu, reel) {
    if (reel === 0) {
      return prevu > 0 ? "déjà au maximum" : "déjà au minimum";
    }
    return reel > 0 ? "+" + reel : String(reel);
  }

  /* Affiche l'écart réel (une jauge bornée peut ne pas bouger). */
  function afficherEffets(effets, avant) {
    var liste = $("etape-effets");
    liste.textContent = "";
    jauges().forEach(function (j) {
      var prevu = effets[j.cle];
      if (!prevu) {
        return;
      }
      var reel = etat.valeurs[j.cle] - avant[j.cle];
      var li = document.createElement("li");
      var fleche = document.createElement("span");
      fleche.setAttribute("aria-hidden", "true");
      fleche.textContent = prevu > 0 ? " ▲ " : " ▼ ";
      li.appendChild(document.createTextNode(j.nom));
      li.appendChild(fleche);
      li.appendChild(document.createTextNode(texteEffet(prevu, reel)));
      liste.appendChild(li);
    });
  }

  function preparerEcran(titre, surtitre, texte) {
    $("etape-progression").textContent = surtitre;
    $("barre-quiz").style.width = (etat.index / etapes().length) * 100 + "%";
    $("etape-titre").textContent = titre;
    $("etape-texte").textContent = texte;
    $("etape-resultat").hidden = true;
    afficherJauges($("jauges"));
    montrerEcran("ecran-etape");
  }

  function creerBoutonOption(option, rang) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "bouton";
    b.textContent = option.choix;
    b.addEventListener("click", function () {
      choisir(option, rang, b);
    });
    return b;
  }

  function afficherEtape() {
    var e = etapes()[etat.index];
    var total = etapes().length;
    preparerEcran(e.titre, "Étape " + (etat.index + 1) + " / " + total + " · " + e.chaine, e.texte);
    var options = $("etape-options");
    options.textContent = "";
    e.options.forEach(function (o, rang) {
      options.appendChild(creerBoutonOption(o, rang));
    });
    options.hidden = false;
    $("etape-titre").focus();
  }

  function dernierEcran() {
    return etat.index + 1 === etapes().length && !etat.evenementsEnAttente.length;
  }

  function montrerResultat(consequence, effets) {
    var avant = etat.valeurs;
    appliquer(effets);
    $("etape-consequence").textContent = consequence;
    afficherEffets(effets, avant);
    $("bouton-suivant").textContent = dernierEcran() ? "Voir mon bilan" : "Suivant";
    afficherJauges($("jauges"));
    $("etape-resultat").hidden = false;
    $("etape-consequence").focus();
  }

  /* Note le choix et prépare les surprises, sans toucher à l'affichage (sert aussi à rejouer). */
  function noter(option, rang) {
    if (option.drapeau) {
      etat.drapeaux = etat.drapeaux.concat(option.drapeau);
    }
    etat.bilans = etat.bilans.concat(option.bilan);
    var numero = etat.index + 1;
    etat.evenementsEnAttente = (window.CHEF_PROJET_EVENEMENTS || []).filter(function (ev) {
      return ev.apresEtape === numero && etat.drapeaux.indexOf(ev.siDrapeau) !== -1;
    });
    etat.choix = etat.choix.concat(rang);
    window.Partie.ecrire(CLE, etat.choix);
  }

  function choisir(option, rang, bouton) {
    document.querySelectorAll("#etape-options button").forEach(function (b) {
      b.disabled = true;
      if (b === bouton) {
        b.classList.add("choisi");
      }
    });
    noter(option, rang);
    montrerResultat(option.consequence, option.effets);
  }

  function afficherEvenement(ev) {
    preparerEcran(ev.titre, "Pendant ce temps…", ev.texte);
    $("etape-options").hidden = true;
    etat.bilans = etat.bilans.concat(ev.bilan);
    montrerResultat("Ce que ça change :", ev.effets);
  }

  /* Une étape entière sans affichage : le choix, ses effets, puis les surprises qu'il déclenche. */
  function rejouerEtape(rang) {
    var option = etapes()[etat.index].options[rang];
    noter(option, rang);
    appliquer(option.effets);
    etat.evenementsEnAttente.forEach(function (ev) {
      etat.bilans = etat.bilans.concat(ev.bilan);
      appliquer(ev.effets);
    });
    etat.evenementsEnAttente = [];
    etat.index += 1;
  }

  /* À égalité, la première jauge de CHEF_PROJET_JAUGES l'emporte : l'ordre du tableau
     (qualité, budget, sobriété, confiance) est l'ordre de priorité de la question. */
  function jaugeLaPlusBasse() {
    return jauges().reduce(function (min, j) {
      return etat.valeurs[j.cle] < etat.valeurs[min.cle] ? j : min;
    }).cle;
  }

  function afficherBilan() {
    afficherJauges($("jauges-bilan"));
    var liste = $("bilan-liste");
    liste.textContent = "";
    etat.bilans.forEach(function (phrase) {
      var li = document.createElement("li");
      li.textContent = phrase;
      liste.appendChild(li);
    });
    $("bilan-question").textContent = (window.CHEF_PROJET_QUESTIONS || {})[jaugeLaPlusBasse()] || "";
    $("barre-quiz").style.width = "100%";
    montrerEcran("ecran-bilan");
    $("titre-bilan").focus();
  }

  function suivant() {
    if (etat.evenementsEnAttente.length) {
      var ev = etat.evenementsEnAttente[0];
      etat.evenementsEnAttente = etat.evenementsEnAttente.slice(1);
      afficherEvenement(ev);
      return;
    }
    etat.index += 1;
    if (etat.index < etapes().length) {
      afficherEtape();
    } else {
      afficherBilan();
    }
  }

  function commencer() {
    window.Partie.effacer(CLE);
    etat = etatInitial();
    afficherEtape();
  }

  function partieGardee() {
    return window.Partie.lireChoix(CLE, etapes().length, function (rang, numero) {
      return Number.isInteger(rang) && rang >= 0 && rang < etapes()[numero].options.length;
    });
  }

  /* Rejoue les choix gardés, puis réaffiche la dernière décision avec sa conséquence. */
  function reprendre() {
    var choix = partieGardee();
    if (!choix) {
      commencer();
      return;
    }
    etat = etatInitial();
    choix.slice(0, -1).forEach(rejouerEtape);
    afficherEtape();
    var rang = choix[choix.length - 1];
    choisir(etapes()[etat.index].options[rang], rang, $("etape-options").children[rang]);
  }

  function proposerReprise() {
    var choix = partieGardee();
    if (!choix) {
      return;
    }
    $("bouton-reprendre").textContent = "Revenir à ma partie (étape " + choix.length + " / " + etapes().length + ")";
    $("bouton-reprendre").hidden = false;
    $("bouton-commencer").textContent = "Nouvelle partie";
  }

  document.addEventListener("DOMContentLoaded", function () {
    ["etape-titre", "etape-consequence", "titre-bilan"].forEach(function (id) {
      $(id).setAttribute("tabindex", "-1");
    });
    $("bouton-commencer").addEventListener("click", commencer);
    $("bouton-reprendre").addEventListener("click", reprendre);
    $("bouton-rejouer").addEventListener("click", commencer);
    $("bouton-suivant").addEventListener("click", suivant);
    proposerReprise();
    montrerEcran("ecran-accueil");
  });
})();
