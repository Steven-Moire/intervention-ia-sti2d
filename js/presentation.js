/*
 * presentation.js — navigation de la présentation, sans dépendance.
 *
 * Clavier : flèches, Page préc./suiv., Espace, Début/Fin
 *           F = plein écran, A ou ? = aide, S = thème clair/sombre
 *           N = notes de l'orateur, seulement en mode intervenant (?admin)
 * Boutons : parcours 1 h / 2 h, thème, aide (+ notes en mode intervenant)
 * Tactile : balayage gauche/droite
 * URL     : #12 ouvre la diapositive 12, #def-poids celle qui contient cet élément ; ?admin = mode intervenant (bouton N) ;
 *           ?parcours=1h|2h|complet (toujours présent dans l'adresse) et ?theme=clair|sombre
 *           fixent le réglage au chargement. Le parcours complet (autonomie) s'ouvre par un
 *           lien de la diapositive #ressources, pas par le bouton.
 */
(function () {
  "use strict";

  var SEUIL_SWIPE = 50; // px horizontaux minimum pour un balayage
  var diapos = [];
  var courante = 0;
  // Parcours du plus court au plus long. Une diapositive data-parcours="2h" apparaît
  // dans le parcours 2 h et dans tous les plus longs ; sans data-parcours, partout.
  // Pour un nouveau parcours : l'ajouter ici et marquer ses diapositives data-parcours="…".
  var PARCOURS = ["1h", "2h", "complet"];
  // Parcours proposés par le bouton (ceux qu'on présente en classe).
  var PARCOURS_BOUTON = ["1h", "2h"];
  var PARCOURS_PAR_DEFAUT = "2h";
  var parcoursActuel = PARCOURS_PAR_DEFAUT;

  function estAdmin() {
    return new URLSearchParams(window.location.search).has("admin");
  }

  function lireParcours() {
    var demande = new URLSearchParams(window.location.search).get("parcours");
    return PARCOURS.indexOf(demande) === -1 ? PARCOURS_PAR_DEFAUT : demande;
  }

  function libelle(parcours) {
    return parcours.replace(/^(\d+)h$/, "$1 h"); // « 2h » → « 2 h », « complet » inchangé
  }

  // Depuis le parcours complet, le bouton ramène au parcours par défaut.
  function parcoursSuivant(parcours) {
    var position = PARCOURS_BOUTON.indexOf(parcours);
    return position === -1 ? PARCOURS_PAR_DEFAUT : PARCOURS_BOUTON[(position + 1) % PARCOURS_BOUTON.length];
  }

  function estHorsParcours(diapo, parcours) {
    var minimum = diapo.getAttribute("data-parcours");
    return minimum !== null && PARCOURS.indexOf(minimum) > PARCOURS.indexOf(parcours);
  }

  function toutesLesDiapos() {
    return Array.prototype.slice.call(document.querySelectorAll(".diapo"));
  }

  function preparerParcours(parcours) {
    parcoursActuel = parcours;
    var toutes = toutesLesDiapos();
    toutes.forEach(function (d) {
      var horsParcours = estHorsParcours(d, parcours);
      d.classList.toggle("hors-parcours", horsParcours);
      if (horsParcours) {
        d.classList.remove("active");
      }
    });
    diapos = toutes.filter(function (d) {
      return !d.classList.contains("hors-parcours");
    });
    document.body.setAttribute("data-parcours", parcours); // pour .seulement-complet / .sauf-complet
    var duree = document.getElementById("parcours-duree");
    if (duree) {
      duree.textContent = libelle(parcours);
    }
    var bouton = document.getElementById("bouton-parcours");
    if (bouton) {
      bouton.setAttribute("aria-label",
        "Parcours " + libelle(parcours) + " : passer au parcours " + libelle(parcoursSuivant(parcours)));
    }
  }

  // L'adresse affiche toujours le parcours (?parcours=1h, ?parcours=2h…) : on sait ce qu'on
  // projette, et un rechargement reste sur le même parcours.
  function memoriserParcoursDansAdresse(parcours) {
    var params = new URLSearchParams(window.location.search);
    params.set("parcours", parcours);
    var requete = params.toString().replace(/=(?=&|$)/g, ""); // « ?admin » plutôt que « ?admin= »
    history.replaceState(null, "", window.location.pathname + (requete ? "?" + requete : "") + window.location.hash);
  }

  function basculerParcours() {
    var actuelle = diapos[courante];
    preparerParcours(parcoursSuivant(parcoursActuel));
    // Si la diapositive affichée devient facultative, on recule jusqu'à la précédente du parcours.
    var toutes = toutesLesDiapos();
    var position = toutes.indexOf(actuelle);
    while (position > 0 && toutes[position].classList.contains("hors-parcours")) {
      position--;
    }
    memoriserParcoursDansAdresse(parcoursActuel);
    afficher(diapos.indexOf(toutes[position]));
  }

  function lireTheme() {
    var theme = new URLSearchParams(window.location.search).get("theme");
    return theme === "clair" || theme === "sombre" ? theme : null;
  }

  function themeActuel() {
    var force = document.documentElement.getAttribute("data-theme");
    if (force) {
      return force;
    }
    var systemeSombre = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return systemeSombre ? "sombre" : "clair";
  }

  // theme null = suivre le système ; le bouton affiche le thème vers lequel il bascule.
  function appliquerTheme(theme) {
    if (theme) {
      document.documentElement.setAttribute("data-theme", theme);
    }
    var bouton = document.getElementById("bouton-theme");
    if (bouton) {
      var sombre = themeActuel() === "sombre";
      bouton.setAttribute("data-icone", sombre ? "soleil" : "lune");
      bouton.setAttribute("aria-label", sombre ? "Passer en thème clair" : "Passer en thème sombre");
    }
  }

  function basculerTheme() {
    appliquerTheme(themeActuel() === "sombre" ? "clair" : "sombre");
  }

  // #12 : douzième diapositive du parcours ; #def-poids : celle qui contient cet élément
  // (index du glossaire, js/glossaire.js). Adresse inconnue : première diapositive.
  function lireHash() {
    var brut = window.location.hash.replace("#", "");
    var n = parseInt(brut, 10);
    if (!isNaN(n)) {
      return Math.min(Math.max(n - 1, 0), diapos.length - 1);
    }
    var cible = null;
    try {
      cible = brut ? document.getElementById(decodeURIComponent(brut)) : null;
    } catch (e) {
      cible = null; // adresse mal encodée (« #%E0 ») : traitée comme inconnue
    }
    var position = cible ? diapos.indexOf(cible.closest(".diapo")) : -1;
    return position === -1 ? 0 : position;
  }

  // Étapes : éléments class="etape" révélés un à un par « suivante », dans l'ordre du document
  // (un parent avant ses enfants). Sans JavaScript ou à l'impression, tout est visible.
  function etapesDe(diapo) {
    return Array.prototype.slice.call(diapo.querySelectorAll(".etape"));
  }

  function etapeSuivanteCachee() {
    return diapos[courante].querySelector(".etape.etape-cachee");
  }

  function derniereEtapeVisible() {
    var visibles = diapos[courante].querySelectorAll(".etape:not(.etape-cachee)");
    return visibles.length ? visibles[visibles.length - 1] : null;
  }

  // etapesVisibles : true en revenant en arrière (on retrouve la diapositive complète).
  function afficher(index, etapesVisibles) {
    courante = Math.min(Math.max(index, 0), diapos.length - 1);
    etapesDe(diapos[courante]).forEach(function (e) {
      e.classList.toggle("etape-cachee", !etapesVisibles);
    });
    diapos.forEach(function (d, i) {
      var active = i === courante;
      d.classList.toggle("active", active);
      d.setAttribute("aria-hidden", active ? "false" : "true");
    });
    var total = diapos.length;
    var barre = document.getElementById("progression-barre");
    if (barre) {
      barre.style.width = (total > 1 ? (courante / (total - 1)) * 100 : 100) + "%";
    }
    var progression = document.getElementById("progression");
    if (progression) {
      progression.setAttribute("aria-valuenow", String(courante + 1));
      progression.setAttribute("aria-valuemax", String(total));
    }
    var compteur = document.getElementById("compteur");
    if (compteur) {
      compteur.textContent = courante + 1 + " / " + total;
    }
    var hash = "#" + (courante + 1);
    if (window.location.hash !== hash) {
      history.replaceState(null, "", hash);
    }
    diapos[courante].scrollTop = 0;
    signalerAvancee();
  }

  // Nouvelle diapositive ou nouvelle étape : bulles.js ferme la bulle ouverte.
  function signalerAvancee() {
    document.dispatchEvent(new CustomEvent("diapo-avancee"));
  }

  function suivante() {
    var etape = etapeSuivanteCachee();
    if (etape) {
      etape.classList.remove("etape-cachee");
      signalerAvancee();
      return;
    }
    afficher(courante + 1, false);
  }

  function precedente() {
    var etape = derniereEtapeVisible();
    if (etape) {
      etape.classList.add("etape-cachee");
      signalerAvancee();
      return;
    }
    if (courante > 0) {
      afficher(courante - 1, true);
    }
  }

  function basculerNotes() {
    if (!document.body.classList.contains("admin")) {
      return; // notes réservées au mode intervenant : pas d'affichage par erreur devant la classe
    }
    var visibles = document.body.classList.toggle("notes-visibles");
    var bouton = document.getElementById("bouton-notes");
    if (bouton) {
      bouton.setAttribute("aria-pressed", visibles ? "true" : "false");
    }
  }

  function basculerAide() {
    var aide = document.getElementById("aide");
    if (aide) {
      aide.hidden = !aide.hidden;
    }
  }

  function basculerPleinEcran() {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(function () {
        /* refusé par le navigateur : on reste en fenêtre */
      });
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  function estChampDeSaisie(cible) {
    return cible && /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName);
  }

  var ACTIONS_CLAVIER = {
    ArrowRight: suivante,
    ArrowDown: suivante,
    PageDown: suivante,
    " ": suivante,
    ArrowLeft: precedente,
    ArrowUp: precedente,
    PageUp: precedente,
    Home: function () { afficher(0); },
    End: function () { afficher(diapos.length - 1); },
    n: basculerNotes,
    N: basculerNotes,
    f: basculerPleinEcran,
    F: basculerPleinEcran,
    a: basculerAide,
    A: basculerAide,
    "?": basculerAide,
    s: basculerTheme,
    S: basculerTheme,
    Escape: function () {
      var aide = document.getElementById("aide");
      if (aide) {
        aide.hidden = true;
      }
    }
  };

  // Espace sur un terme du glossaire ouvre sa bulle (bulles.js) au lieu de changer de diapositive.
  function estEspaceSurTerme(e) {
    return e.key === " " && e.target && e.target.classList && e.target.classList.contains("terme");
  }

  function surClavier(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || estChampDeSaisie(e.target) || estEspaceSurTerme(e)) {
      return;
    }
    var action = ACTIONS_CLAVIER[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  }

  function activerSwipe() {
    var depart = null;
    document.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) {
        depart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!depart || e.changedTouches.length !== 1) {
        return;
      }
      var dx = e.changedTouches[0].clientX - depart.x;
      var dy = e.changedTouches[0].clientY - depart.y;
      depart = null;
      if (Math.abs(dx) < SEUIL_SWIPE || Math.abs(dx) < Math.abs(dy)) {
        return; // geste trop court ou défilement vertical
      }
      if (dx < 0) {
        suivante();
      } else {
        precedente();
      }
    }, { passive: true });
  }

  function brancherBoutons() {
    var liens = {
      "bouton-precedent": precedente,
      "bouton-suivant": suivante,
      "bouton-notes": basculerNotes,
      "bouton-parcours": basculerParcours,
      "bouton-theme": basculerTheme,
      "bouton-aide": basculerAide,
      "aide-fermer": basculerAide
    };
    Object.keys(liens).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener("click", liens[id]);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.body.classList.add("js");
    if (estAdmin()) {
      document.body.classList.add("admin");
      var boutonNotes = document.getElementById("bouton-notes");
      if (boutonNotes) {
        boutonNotes.hidden = false;
      }
    }
    preparerParcours(lireParcours());
    memoriserParcoursDansAdresse(parcoursActuel);
    appliquerTheme(lireTheme());
    brancherBoutons();
    activerSwipe();
    document.addEventListener("keydown", surClavier);
    // Export PDF : les réponses repliées (<details>) sont dépliées pour l'impression.
    window.addEventListener("beforeprint", function () {
      document.querySelectorAll("details.reponse").forEach(function (d) {
        d.open = true;
      });
    });
    window.addEventListener("hashchange", function () {
      afficher(lireHash());
    });
    afficher(lireHash());
  });
})();
