/*
 * bulles.js — bulles d'explication des termes du glossaire, sans dépendance.
 *
 * Balisage : <button type="button" class="terme" data-terme="poids">poids</button>
 * La définition n'est écrite qu'une fois, dans les diapositives de glossaire :
 *   <dt id="def-poids">Poids</dt><dd>…</dd>   (scripts/check_links.py vérifie chaque clé)
 *
 * Survol : seulement sur un appareil qui sait survoler (souris).
 * Toucher / clic : ouvre ; retoucher le mot ou toucher ailleurs : ferme.
 * Clavier : Tab ouvre, Entrée ou Espace ouvre / ferme, Échap ferme.
 * Nouvelle diapositive ou nouvelle étape (événement « diapo-avancee » de presentation.js) : ferme.
 */
(function () {
  "use strict";

  var DELAI_OUVERTURE_MS = 120;
  var DELAI_FERMETURE_MS = 250;
  var MARGE_PX = 8;
  var PREFIXE_DEFINITION = "def-";

  var bulle = null;
  var termeOuvert = null;
  var minuterie = null;
  var survolPossible = window.matchMedia !== undefined && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function definition(cle) {
    var dt = document.getElementById(PREFIXE_DEFINITION + cle);
    var dd = dt ? dt.nextElementSibling : null;
    if (!dd || dd.tagName !== "DD") {
      return null;
    }
    return { titre: dt.textContent, texte: dd.textContent };
  }

  function creerBulle() {
    bulle = document.createElement("div");
    bulle.id = "bulle";
    bulle.className = "bulle";
    bulle.setAttribute("role", "tooltip");
    bulle.hidden = true;
    document.body.appendChild(bulle);
  }

  function remplir(def) {
    var titre = document.createElement("strong");
    titre.textContent = def.titre;
    var texte = document.createElement("span");
    texte.textContent = def.texte;
    bulle.replaceChildren(titre, texte);
  }

  // Sous le mot, ou au-dessus s'il manque de place ; jamais sous la barre de navigation.
  // Très grande police sur petit écran : la bulle est limitée à la place disponible et défile.
  function placer(terme) {
    var zone = terme.getBoundingClientRect();
    var barre = document.querySelector(".navigation");
    var bas = barre && barre.offsetHeight ? barre.getBoundingClientRect().top : window.innerHeight;
    var largeurEcran = document.documentElement.clientWidth;
    bulle.style.left = "0px";
    bulle.style.top = "0px";
    bulle.style.maxHeight = Math.max(0, bas - 2 * MARGE_PX) + "px";
    var largeur = bulle.offsetWidth;
    var hauteur = bulle.offsetHeight;
    var gauche = Math.max(MARGE_PX, Math.min(zone.left, largeurEcran - largeur - MARGE_PX));
    var haut = zone.bottom + MARGE_PX;
    if (haut + hauteur > bas - MARGE_PX) {
      var auDessus = zone.top - hauteur - MARGE_PX;
      haut = auDessus >= MARGE_PX ? auDessus : bas - MARGE_PX - hauteur; // sinon : collée à la barre
    }
    bulle.style.left = gauche + "px";
    bulle.style.top = Math.max(MARGE_PX, haut) + "px";
  }

  function annulerMinuterie() {
    window.clearTimeout(minuterie);
    minuterie = null;
  }

  function fermer() {
    annulerMinuterie();
    if (!termeOuvert) {
      return;
    }
    termeOuvert.setAttribute("aria-expanded", "false");
    termeOuvert.removeAttribute("aria-describedby");
    termeOuvert = null;
    bulle.hidden = true;
  }

  function ouvrir(terme) {
    annulerMinuterie();
    var def = definition(terme.getAttribute("data-terme"));
    if (!def) {
      return; // clé sans définition : check_links.py la signale, on ne montre rien
    }
    if (termeOuvert && termeOuvert !== terme) {
      fermer();
    }
    remplir(def);
    bulle.hidden = false;
    placer(terme);
    termeOuvert = terme;
    terme.setAttribute("aria-expanded", "true");
    terme.setAttribute("aria-describedby", bulle.id);
  }

  function plusTard(action) {
    annulerMinuterie();
    minuterie = window.setTimeout(action, action === fermer ? DELAI_FERMETURE_MS : DELAI_OUVERTURE_MS);
  }

  function termeDe(cible) {
    return cible && cible.closest ? cible.closest(".terme") : null;
  }

  function estFocusClavier(element) {
    try {
      return element.matches(":focus-visible");
    } catch (e) {
      return false; // navigateur trop ancien : pas d'ouverture au focus, le clic reste possible
    }
  }

  // detail === 0 : clic produit par Entrée ou Espace ; avec la souris, le survol a déjà ouvert.
  function surClic(e) {
    var terme = termeDe(e.target);
    if (terme) {
      var basculer = e.detail === 0 || !survolPossible;
      if (basculer && termeOuvert === terme) {
        fermer();
      } else {
        ouvrir(terme);
      }
      return;
    }
    if (!bulle.contains(e.target)) {
      fermer();
    }
  }

  // La bulle suit son mot quand la diapositive défile, et se ferme s'il sort de l'écran.
  function suivreDefilement() {
    if (!termeOuvert) {
      return;
    }
    var zone = termeOuvert.getBoundingClientRect();
    if (zone.bottom < 0 || zone.top > window.innerHeight) {
      fermer();
    } else {
      placer(termeOuvert);
    }
  }

  function brancherSurvol() {
    document.addEventListener("mouseover", function (e) {
      var terme = termeDe(e.target);
      if (terme) {
        plusTard(function () { ouvrir(terme); });
      } else if (bulle.contains(e.target)) {
        annulerMinuterie();
      }
    });
    document.addEventListener("mouseout", function (e) {
      if (termeDe(e.target) || bulle.contains(e.target)) {
        plusTard(fermer);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var termes = document.querySelectorAll(".terme");
    if (!termes.length) {
      return;
    }
    creerBulle();
    termes.forEach(function (terme) {
      terme.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", surClic);
    document.addEventListener("focusin", function (e) {
      var terme = termeDe(e.target);
      if (terme && estFocusClavier(terme)) {
        ouvrir(terme);
      }
    });
    document.addEventListener("focusout", function (e) {
      if (termeOuvert && termeDe(e.target) === termeOuvert) {
        fermer();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        fermer();
      }
    });
    if (survolPossible) {
      brancherSurvol();
    }
    document.addEventListener("diapo-avancee", fermer);
    document.addEventListener("scroll", suivreDefilement, true); // une diapositive défile sur téléphone
    window.addEventListener("resize", fermer);
  });
})();
