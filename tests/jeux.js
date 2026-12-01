/*
 * jeux.js — joue les deux jeux de la fiche 2 du début à la fin et vérifie leur logique.
 *
 * Utilisation (depuis le dossier tests/) : npm test (lance aussi telephones.js),
 * ou node jeux.js seul. NAVIGATEUR=chrome pour utiliser Google Chrome.
 *
 * - « Feu rouge, orange ou vert ? » : données complètes, score attendu, « Je ne sais pas »
 *   signalé dans le récapitulatif, « Rejouer » repart de zéro ;
 * - « Chef de projet » : trois parcours, surprises déclenchées au bon moment, jauges
 *   entre 0 et 5, bouton « Voir mon bilan » à la fin, « Rejouer autrement » remet à zéro ;
 * - partout : aucune erreur JavaScript, aucune requête vers Internet.
 * Code de sortie 1 au moindre problème.
 */
"use strict";

const { chromium } = require("playwright-core");
const path = require("path");

const RACINE = path.resolve(__dirname, "..");
const NAVIGATEUR = process.env.NAVIGATEUR || "msedge";
const NIVEAUX = ["interdit", "haut-risque", "transparence", "minimal"];

function adresse(fichier) {
  return "file:///" + path.join(RACINE, fichier).split(path.sep).join("/");
}

async function nouvellePage(nav, problemes) {
  const ctx = await nav.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problemes.push("erreur JavaScript : " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") {
      problemes.push("console : " + m.text());
    }
  });
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) {
      problemes.push("requête externe : " + r.url());
    }
  });
  return { ctx, page };
}

async function verifierDonneesFeux(page, problemes) {
  const erreurs = await page.evaluate((niveaux) => {
    const champs = ["titre", "situation", "pourquoi", "apport", "risque", "sansIa", "metier"];
    return (window.FEUX_SITUATIONS || []).flatMap((s, i) => {
      const manquants = champs.filter((c) => !s[c]).map((c) => `situation ${i + 1} : champ « ${c} » vide`);
      return niveaux.includes(s.niveau) ? manquants : manquants.concat(`situation ${i + 1} : niveau inconnu`);
    });
  }, NIVEAUX);
  problemes.push(...erreurs);
}

async function jouerFeux(page, reponses) {
  await page.click("#bouton-commencer");
  for (const r of reponses) {
    await page.click(`#choix button[data-reponse="${r}"]`);
    await page.click("#bouton-suivant");
  }
}

async function testerFeux(nav) {
  const problemes = [];
  const { ctx, page } = await nouvellePage(nav, problemes);
  await page.goto(adresse("activites/feux-du-reglement.html"));
  await verifierDonneesFeux(page, problemes);

  const bonnes = await page.evaluate(() => window.FEUX_SITUATIONS.map((s) => s.niveau));
  const reponses = bonnes.slice();
  reponses[0] = "ne-sais-pas";
  reponses[1] = bonnes[1] === "minimal" ? "interdit" : "minimal";
  await jouerFeux(page, reponses);
  const attendu = `${bonnes.length - 2} / ${bonnes.length}`;
  const score = await page.textContent("#score-final");
  if (score !== attendu) {
    problemes.push(`score ${score} au lieu de ${attendu}`);
  }
  const recap = await page.locator("#recap li").allTextContents();
  if (!recap[0].includes("(tu ne savais pas)") || !recap[1].startsWith("✗")) {
    problemes.push("récapitulatif : « Je ne sais pas » ou réponse fausse mal signalé");
  }

  await page.click("#bouton-recommencer");
  const numero = await page.textContent("#question-numero");
  const scoreDepart = await page.textContent("#question-score");
  if (!numero.startsWith("1 /") || scoreDepart !== "Score : 0") {
    problemes.push(`« Rejouer » ne repart pas de zéro (${numero}, ${scoreDepart})`);
  }
  await ctx.close();
  return problemes;
}

async function valeursJauges(page, id) {
  const textes = await page.locator(`#${id} .jauge-valeur`).allTextContents();
  return textes.map((t) => Number(t.match(/(\d+)\/5/)[1]));
}

async function jouerChef(page, choix, problemes) {
  const surprises = [];
  let restants = choix.slice();
  await page.click("#bouton-commencer");
  for (let tour = 0; tour < 20; tour++) {
    if (await page.isVisible("#ecran-bilan")) {
      return surprises;
    }
    const valeurs = await valeursJauges(page, "jauges");
    if (valeurs.some((v) => v < 0 || v > 5)) {
      problemes.push(`jauge hors de 0 à 5 : ${valeurs.join(", ")}`);
    }
    const options = await page.isVisible("#etape-options");
    const resultat = await page.isVisible("#etape-resultat");
    if (options && !resultat) {
      await page.locator("#etape-options button").nth(restants[0]).click();
      restants = restants.slice(1);
      continue;
    }
    if (!options) {
      surprises.push(await page.textContent("#etape-titre"));
    }
    const libelle = await page.textContent("#bouton-suivant");
    await page.click("#bouton-suivant");
    const fini = await page.isVisible("#ecran-bilan");
    if (fini !== (libelle === "Voir mon bilan")) {
      problemes.push(`bouton « ${libelle} » ${fini ? "avant le bilan" : "alors que le jeu continue"}`);
    }
  }
  problemes.push("le bilan n'est jamais affiché");
  return surprises;
}

async function testerChef(nav) {
  const problemes = [];
  const { ctx, page } = await nouvellePage(nav, problemes);
  await page.goto(adresse("activites/chef-de-projet.html"));

  // [choix à chaque étape (index de l'option), surprises attendues]
  const parcours = [
    [[1, 0, 1, 1, 0, 0], ["Surprise : la première semaine", "Bonne nouvelle : le secours"]],
    [[0, 1, 0, 2, 1, 2], []],
    [[0, 2, 0, 0, 2, 1], ["Surprise : l'équipe de nuit"]]
  ];
  for (const [choix, attendues] of parcours) {
    const vues = await jouerChef(page, choix, problemes);
    if (vues.join(" | ") !== attendues.join(" | ")) {
      problemes.push(`parcours ${choix.join("")} : surprises « ${vues.join(" | ")} » au lieu de « ${attendues.join(" | ")} »`);
    }
    const lignesBilan = await page.locator("#bilan-liste li").count();
    if (lignesBilan !== choix.length + attendues.length) {
      problemes.push(`parcours ${choix.join("")} : ${lignesBilan} lignes de bilan au lieu de ${choix.length + attendues.length}`);
    }
    if (!(await page.textContent("#bilan-question")).trim()) {
      problemes.push(`parcours ${choix.join("")} : question du bilan vide`);
    }
    await page.click("#bouton-rejouer");
    const depart = await valeursJauges(page, "jauges");
    if (depart.some((v) => v !== 3) || !(await page.textContent("#etape-titre")).startsWith("1.")) {
      problemes.push(`« Rejouer autrement » ne remet pas à zéro (${depart.join(", ")})`);
    }
    await page.goto(adresse("activites/chef-de-projet.html"));
  }
  await ctx.close();
  return problemes;
}

(async () => {
  const nav = await chromium.launch({ channel: NAVIGATEUR });
  let echecs = 0;
  for (const [nom, tester] of [["Feu rouge, orange ou vert ?", testerFeux], ["Chef de projet", testerChef]]) {
    const problemes = await tester(nav);
    console.log(problemes.length ? `ÉCHEC  ${nom}\n  - ${problemes.join("\n  - ")}` : `ok     ${nom}`);
    echecs += problemes.length ? 1 : 0;
  }
  await nav.close();
  console.log(echecs ? `\n${echecs} jeu(x) en échec.` : "\nLes deux jeux fonctionnent.");
  process.exit(echecs ? 1 : 0);
})().catch((e) => {
  console.error(e.message);
  console.error(`Navigateur « ${NAVIGATEUR} » introuvable ? Essayer NAVIGATEUR=chrome ou NAVIGATEUR=msedge.`);
  process.exit(1);
});
