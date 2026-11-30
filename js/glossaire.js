/*
 * glossaire.js — index alphabétique en tête de chaque diapositive de glossaire, sans dépendance.
 *
 * Il prend place dans la rangée <div class="glossaire-outils">, à côté de la légende ★,
 * pour ne coûter qu'une ligne (les diapositives de glossaire sont pleines en 1280×720).
 * L'index est construit à partir des <dt id="def-…"> des listes .glossaire : rien à
 * recopier à la main, un terme ajouté au glossaire apparaît tout seul dans l'index.
 * Chaque mot est un lien #def-… : presentation.js ouvre la diapositive qui le contient,
 * puis le terme est surligné (classe « repere ») et amené à l'écran.
 * Un terme marqué <div class="a-retenir"> garde son étoile dans l'index.
 * Sans JavaScript, pas d'index : le glossaire reste lisible tel quel.
 */
(function () {
  "use strict";

  var termeVise = null;

  function termesTries() {
    var dts = Array.prototype.slice.call(document.querySelectorAll(".glossaire dt[id]"));
    return dts
      .map(function (dt) {
        return { id: dt.id, nom: dt.textContent, aRetenir: dt.parentElement.classList.contains("a-retenir") };
      })
      .sort(function (a, b) {
        return a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" });
      });
  }

  function creerIndex(termes) {
    var details = document.createElement("details");
    details.className = "index-glossaire";
    var resume = document.createElement("summary");
    resume.textContent = "Trouver un mot (index de A à Z)";
    var liste = document.createElement("ul");
    termes.forEach(function (t) {
      var lien = document.createElement("a");
      lien.href = "#" + t.id;
      lien.textContent = t.nom;
      var item = document.createElement("li");
      if (t.aRetenir) {
        item.className = "a-retenir";
      }
      item.appendChild(lien);
      liste.appendChild(item);
    });
    details.append(resume, liste);
    return details;
  }

  function surClicIndex(evenement) {
    var lien = evenement.target.closest(".index-glossaire a");
    if (!lien) {
      return;
    }
    termeVise = document.getElementById(lien.getAttribute("href").slice(1));
    lien.closest("details").open = false;
  }

  // Après presentation.js (scripts chargés dans cet ordre) : la bonne diapositive est déjà affichée.
  function surChangementAdresse() {
    if (!termeVise) {
      return;
    }
    document.querySelectorAll(".glossaire .repere").forEach(function (el) {
      el.classList.remove("repere");
    });
    var bloc = termeVise.parentElement;
    bloc.classList.add("repere");
    bloc.scrollIntoView({ block: "nearest" });
    termeVise = null;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var rangees = document.querySelectorAll(".glossaire-outils");
    if (!rangees.length) {
      return;
    }
    var termes = termesTries();
    rangees.forEach(function (rangee) {
      rangee.prepend(creerIndex(termes));
    });
    document.addEventListener("click", surClicIndex);
    window.addEventListener("hashchange", surChangementAdresse);
  });
})();
