/*
 * jeux.js — joue les jeux (quiz et fiche 2) du début à la fin et vérifie leur logique.
 *
 * Utilisation (depuis le dossier tests/) : npm test (lance aussi telephones.js),
 * ou node jeux.js seul. NAVIGATEUR=chrome pour utiliser Google Chrome.
 *
 * - « Feu rouge, orange ou vert ? » : données complètes, score attendu, « Je ne sais pas »
 *   signalé dans le récapitulatif, « Rejouer » repart de zéro ;
 * - « Chef de projet » : trois parcours, surprises déclenchées au bon moment, jauges
 *   entre 0 et 5, bouton « Voir mon bilan » à la fin, « Rejouer autrement » remet à zéro ;
 * - reprise après rechargement (les trois jeux) : retour sur la dernière correction avec le
 *   bon score, partie finie identique à une partie sans coupure, « Nouvelle partie » efface,
 *   données gardées abîmées ou falsifiées ignorées, stockage bloqué sans erreur ;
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

// Comme un navigateur intégré qui refuse le stockage : tout accès à sessionStorage échoue.
function bloquerStockage() {
  Object.defineProperty(window, "sessionStorage", {
    get() {
      throw new DOMException("stockage bloqué", "SecurityError");
    }
  });
}

async function nouvellePage(nav, problemes, sansStockage = false) {
  const ctx = await nav.newContext({ viewport: { width: 360, height: 740 } });
  if (sansStockage) {
    await ctx.addInitScript(bloquerStockage);
  }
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
  await page.click("#bouton-commencer");
  return finirChef(page, choix, problemes);
}

// Joue jusqu'au bilan à partir de l'écran affiché (début de partie ou partie reprise).
async function finirChef(page, choix, problemes) {
  const surprises = [];
  let restants = choix.slice();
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

/* ---------- Reprise d'une partie après rechargement ---------- */

const CLE_PREFIXE = "intervention-ia-sti2d:";

const JEUX_QUESTIONS = [
  { nom: "IA ou pas IA ?", fichier: "activites/ia-ou-pas-ia.html", cle: "quiz", donnees: "QUIZ_OBJETS", champ: "reponse" },
  {
    nom: "Feu rouge, orange ou vert ?",
    fichier: "activites/feux-du-reglement.html",
    cle: "feux",
    donnees: "FEUX_SITUATIONS",
    champ: "niveau"
  }
];

async function etatReprise(page) {
  const visible = await page.isVisible("#bouton-reprendre");
  return { visible, texte: visible ? await page.textContent("#bouton-reprendre") : "" };
}

// Écrit une valeur gardée « à la main » puis recharge : elle doit être ignorée.
async function verifierDonneesRejetees(page, cle, valeurs, problemes) {
  for (const valeur of valeurs) {
    await page.evaluate(([c, v]) => sessionStorage.setItem(c, v), [CLE_PREFIXE + cle, valeur]);
    await page.reload();
    if ((await etatReprise(page)).visible) {
      problemes.push(`donnée gardée ${valeur.slice(0, 40)} acceptée au lieu d'être ignorée`);
    }
  }
}

async function verifierNouvellePartie(page, problemes) {
  await page.reload();
  if (!(await etatReprise(page)).visible) {
    problemes.push("partie terminée : plus de bouton « Reprendre » après rechargement");
  }
  await page.click("#bouton-commencer");
  await page.reload();
  if ((await etatReprise(page)).visible || (await page.textContent("#bouton-commencer")) !== "Commencer") {
    problemes.push("« Nouvelle partie » n'efface pas la partie gardée");
  }
}

async function testerRepriseQuestions(nav, jeu) {
  const problemes = [];
  const { ctx, page } = await nouvellePage(nav, problemes);
  await page.goto(adresse(jeu.fichier));
  const bonnes = await page.evaluate(([n, c]) => window[n].map((q) => q[c]), [jeu.donnees, jeu.champ]);
  const valeurs = await page.$$eval("#choix button", (bs) => bs.map((b) => b.dataset.reponse));
  const total = bonnes.length;
  const fausse = valeurs.find((v) => v !== bonnes[3] && v !== "ne-sais-pas");

  // 3 bonnes réponses, puis une fausse : le téléphone se verrouille pendant la correction.
  await jouerFeux(page, bonnes.slice(0, 3));
  await page.click(`#choix button[data-reponse="${fausse}"]`);
  await page.reload();
  const reprise = await etatReprise(page);
  if (!reprise.visible || !reprise.texte.includes(`4 / ${total}`)) {
    problemes.push(`bouton « Reprendre » absent ou faux : « ${reprise.texte} »`);
  }
  await page.click("#bouton-reprendre");
  const numero = await page.textContent("#question-numero");
  const score = await page.textContent("#question-score");
  const verdictFaux = await page.locator("#correction-verdict.faux").isVisible();
  if (!numero.startsWith("4 /") || score !== "Score : 3" || !verdictFaux) {
    problemes.push(`reprise : ${numero}, ${score}, correction de la réponse fausse ${verdictFaux ? "vue" : "absente"}`);
  }
  await page.click("#bouton-suivant");
  for (const r of bonnes.slice(4)) {
    await page.click(`#choix button[data-reponse="${r}"]`);
    await page.click("#bouton-suivant");
  }
  const final = await page.textContent("#score-final");
  const lignes = await page.locator("#recap li").count();
  if (final !== `${total - 1} / ${total}` || lignes !== total) {
    problemes.push(`fin après reprise : score ${final}, ${lignes} lignes de récapitulatif`);
  }

  await verifierNouvellePartie(page, problemes);
  const abimees = [`["${valeurs[0]}", "piratage"]`, "{pas du json", "[]", JSON.stringify(new Array(total + 1).fill(valeurs[0]))];
  await verifierDonneesRejetees(page, jeu.cle, abimees, problemes);
  await ctx.close();
  return problemes;
}

async function choixParEtape(page, choix) {
  for (const rang of choix) {
    while (!(await page.isVisible("#etape-options")) || (await page.isVisible("#etape-resultat"))) {
      await page.click("#bouton-suivant");
    }
    await page.locator("#etape-options button").nth(rang).click();
  }
}

async function testerRepriseChef(nav) {
  const problemes = [];
  const { ctx, page } = await nouvellePage(nav, problemes);
  await page.goto(adresse("activites/chef-de-projet.html"));
  const choix = [1, 0, 1, 1, 0, 0];

  // Partie de référence, sans coupure.
  await jouerChef(page, choix, problemes);
  const bilanRef = await page.locator("#bilan-liste li").allTextContents();
  const jaugesRef = await valeursJauges(page, "jauges-bilan");

  // Même partie, coupée après la 3e décision.
  await page.click("#bouton-rejouer");
  await choixParEtape(page, choix.slice(0, 3));
  const titre = await page.textContent("#etape-titre");
  const jauges = await valeursJauges(page, "jauges");
  await page.reload();
  const reprise = await etatReprise(page);
  if (!reprise.visible || !reprise.texte.includes("étape 3 / 6")) {
    problemes.push(`bouton « Reprendre » absent ou faux : « ${reprise.texte} »`);
  }
  await page.click("#bouton-reprendre");
  const jaugesReprise = await valeursJauges(page, "jauges");
  if ((await page.textContent("#etape-titre")) !== titre || !(await page.isVisible("#etape-resultat"))) {
    problemes.push("reprise : pas de retour sur la conséquence de la 3e décision");
  }
  if (jaugesReprise.join() !== jauges.join()) {
    problemes.push(`reprise : jauges ${jaugesReprise.join(", ")} au lieu de ${jauges.join(", ")}`);
  }
  await finirChef(page, choix.slice(3), problemes);
  const bilan = await page.locator("#bilan-liste li").allTextContents();
  const jaugesFin = await valeursJauges(page, "jauges-bilan");
  if (bilan.join("|") !== bilanRef.join("|") || jaugesFin.join() !== jaugesRef.join()) {
    problemes.push("bilan après reprise différent d'une partie sans coupure");
  }

  await verifierNouvellePartie(page, problemes);
  await verifierDonneesRejetees(page, "chef-projet", ["[0, 99]", "[1.5]", '["1"]', "[0,0,0,0,0,0,0]"], problemes);
  await ctx.close();
  return problemes;
}

// Stockage refusé par le navigateur : le jeu marche, sans erreur ni bouton « Reprendre ».
async function testerSansStockage(nav) {
  const problemes = [];
  const { ctx, page } = await nouvellePage(nav, problemes, true);
  const pages = [
    ["activites/ia-ou-pas-ia.html", "#choix button"],
    ["activites/feux-du-reglement.html", "#choix button"],
    ["activites/chef-de-projet.html", "#etape-options button"]
  ];
  for (const [fichier, bouton] of pages) {
    await page.goto(adresse(fichier));
    await page.click("#bouton-commencer");
    await page.locator(bouton).first().click();
    if (!(await page.isVisible("#bouton-suivant"))) {
      problemes.push(`${fichier} : pas de correction quand le stockage est bloqué`);
    }
    await page.reload();
    if ((await etatReprise(page)).visible) {
      problemes.push(`${fichier} : bouton « Reprendre » alors que rien n'a pu être gardé`);
    }
  }
  await ctx.close();
  return problemes;
}

(async () => {
  const nav = await chromium.launch({ channel: NAVIGATEUR });
  let echecs = 0;
  const tests = [
    ["Feu rouge, orange ou vert ?", testerFeux],
    ["Chef de projet", testerChef],
    ...JEUX_QUESTIONS.map((jeu) => [`Reprise : ${jeu.nom}`, (n) => testerRepriseQuestions(n, jeu)]),
    ["Reprise : Chef de projet", testerRepriseChef],
    ["Reprise : stockage bloqué", testerSansStockage]
  ];
  for (const [nom, tester] of tests) {
    const problemes = await tester(nav);
    console.log(problemes.length ? `ÉCHEC  ${nom}\n  - ${problemes.join("\n  - ")}` : `ok     ${nom}`);
    echecs += problemes.length ? 1 : 0;
  }
  await nav.close();
  console.log(echecs ? `\n${echecs} test(s) en échec.` : "\nLes jeux et leur reprise fonctionnent.");
  process.exit(echecs ? 1 : 0);
})().catch((e) => {
  console.error(e.message);
  console.error(`Navigateur « ${NAVIGATEUR} » introuvable ? Essayer NAVIGATEUR=chrome ou NAVIGATEUR=msedge.`);
  process.exit(1);
});
