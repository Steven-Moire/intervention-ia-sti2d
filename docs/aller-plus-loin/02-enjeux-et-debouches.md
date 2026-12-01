# 2. Enjeux et débouchés : qu'est-ce que l'IA change, et pour toi ?

**Objectif :** prolonger la fin de la présentation. Ce que l'IA apporte, ce qui peut coincer (dans l'usine, dans la société, pour la planète), puis les métiers et les formations après un bac STI2D.
**Durée :** 20 minutes de lecture, plus l'exercice « À toi de juger ».
**Niveau :** facile. Cette fiche se lit seule.
**Sur téléphone :** oui, sans compte.

## 1. Dans l'industrie

### Ce que ça apporte

- **Contrôle qualité par caméra.** Un modèle repère une rayure ou une soudure ratée sur chaque pièce, sans se fatiguer en fin de journée.
- **Maintenance prédictive.** Des capteurs mesurent les vibrations ou la température d'un moteur. Le modèle prévient *avant* la panne : on change la pièce au bon moment.
- **Énergie d'un bâtiment.** Le chauffage s'adapte à l'occupation réelle des salles et à la météo prévue.
- **Aide à la conception.** Le logiciel propose plusieurs formes de pièce ; l'ingénieur choisit et vérifie.

### Ce qui peut coincer

- **Les données.** Il en faut beaucoup, et des fiables. Un modèle entraîné avec des photos prises en plein jour se trompe la nuit.
- **Les erreurs.** Un modèle se trompe parfois. Si une pièce défectueuse passe, qui est responsable : le fabricant de la caméra, l'usine, le technicien ?
- **La cybersécurité.** Une machine connectée peut être attaquée.
- **La dépendance.** Les grands modèles appartiennent à peu d'entreprises. Changer de fournisseur peut coûter cher.

> **À retenir :** dans un projet d'IA, on passe plus de temps sur les données (les charger, les trier, les nettoyer) que sur le modèle. Dans des enquêtes auprès de spécialistes des données, c'est environ 40 à 45 % de leur temps, contre 25 à 35 % pour les modèles. *Source : Anaconda, enquêtes « State of Data Science » 2020 et 2022 (temps déclaré par les personnes interrogées).*

## 2. Dans la société

- **Biais.** Un modèle reproduit les défauts de ses données. Souviens-toi de Quick, Draw! : il reconnaît surtout les façons de dessiner les plus fréquentes.
- **Vie privée.** Tes photos, tes messages et tes trajets sont des données.
- **Faux contenus.** Images, voix et vidéos peuvent être fabriquées (« deepfakes »).
- **Erreurs crédibles.** Un assistant peut inventer une réponse avec assurance.
- **Travail.** Des tâches disparaissent, d'autres apparaissent, beaucoup de métiers changent.

### Des règles existent

- Le **RGPD** (Règlement général sur la protection des données) protège tes données personnelles en Europe depuis 2018.
- Le **règlement européen sur l'IA** a été adopté en 2024. Il classe les usages selon leur niveau de risque :
  - **interdit** : par exemple, donner aux gens une note globale de comportement qui décide de ce qu'ils ont le droit d'obtenir ;
  - **haut risque, très encadré** : par exemple, trier des candidatures à un emploi, ou noter un examen qui décide d'une admission ;
  - **transparence obligatoire** : tu dois savoir que tu parles à une machine, ou qu'une image a été fabriquée ;
  - **le reste** (filtre anti-spam, jeu vidéo…) : pas d'obligation particulière.

Le niveau dépend de **l'usage**, pas de la technique : la même caméra est banale si elle regarde des pièces, et encadrée si elle surveille des personnes. Ces règles visent surtout les entreprises et les institutions qui fabriquent ou utilisent ces systèmes, pas toi quand tu te sers d'une IA.

Le règlement s'applique par étapes : les interdictions depuis février 2025, la transparence depuis août 2026. Pour le haut risque, les dates ont été repoussées à fin 2027 ou 2028 par un nouveau texte européen en 2026. Ces dates peuvent encore bouger : vérifie sur le site officiel du droit européen (EUR-Lex) avant de les citer.

> **Réflexe** devant une image ou une info douteuse : d'où ça vient ? Qui d'autre le dit ? Qu'est-ce qui cloche (mains, ombres, texte flou, date) ?

## 3. Pour l'environnement

- **Électricité.** Les centres de données consomment environ **1,5 % de l'électricité mondiale** en 2024. Dans son scénario de référence, l'Agence internationale de l'énergie (AIE) prévoit que cette consommation **double à peu près d'ici 2030**, à un peu moins de 3 %, surtout à cause de l'IA. *Source : AIE, rapport « Energy and AI », 2025.*
- **Eau et matériel.** Refroidir les serveurs demande souvent de l'eau. Fabriquer les puces demande des métaux et beaucoup d'énergie.
- **Entraîner et utiliser.** Entraîner un grand modèle coûte beaucoup, une fois. L'utiliser des millions de fois par jour coûte aussi, en continu. Les chiffres « par question posée » varient beaucoup selon les études : méfie-toi des chiffres précis qui circulent.

**Le lien avec STI2D :** c'est un bilan énergétique, comme pour n'importe quel produit, sur tout son cycle de vie. Un petit modèle embarqué sur un microcontrôleur consomme quelques milliwatts ; un grand modèle tourne dans des centres de données.

> **Sobriété :** choisis le plus petit outil qui fait le travail. Un thermostat n'a pas besoin d'IA : une règle « si température < 19 °C, alors chauffer » suffit.

## 4. À toi de juger

> 🎮 **Version jeu, 5 minutes :** [Feu rouge, orange ou vert ?](https://steven-moire.github.io/intervention-ia-sti2d/activites/feux-du-reglement.html), 9 usages de l'IA à classer selon le règlement européen. Sans compte, rien n'est envoyé. Si le lien ne marche pas, ouvre le fichier `activites/feux-du-reglement.html` du dépôt, ou fais la version écrite ci-dessous.
>
> 🏭 **Pour creuser, 15 minutes :** [Chef de projet : la caméra de l'usine](https://steven-moire.github.io/intervention-ia-sti2d/activites/chef-de-projet.html). Six décisions pour installer une IA dans une usine (données, calcul, alerte, salariés, entretien). Aucun choix n'est parfait : à la fin, un bilan de ce que tes choix ont changé.

Pour chaque situation, cherche quatre choses :
1. Qu'est-ce que ça apporte ?
2. Quel est le risque ?
3. Quel niveau du règlement européen ?
4. Existe-t-il une solution sans IA ?

Puis ouvre la réponse pour comparer. Il n'y a pas toujours une seule bonne réponse : ce qui compte, c'est ta justification.

**Situation A.** Dans une usine, une caméra repère les pièces rayées sur la chaîne.

<details>
<summary>Pistes de réponse</summary>

- **Apport :** contrôle de chaque pièce, sans fatigue.
- **Risque :** des défauts rares, mal représentés dans les données, passent inaperçus.
- **Niveau :** en général sans obligation particulière. Mais si la caméra filme aussi les salariés pour surveiller leur travail, on passe au haut risque.
- **Sans IA ?** Un contrôle par échantillon fait par un humain, ou un capteur qui mesure une seule dimension.

</details>

**Situation B.** À l'entrée d'un lycée, des caméras analysent le visage des élèves pour détecter s'ils sont stressés ou en colère.

<details>
<summary>Pistes de réponse</summary>

- **Apport annoncé :** repérer un élève en difficulté.
- **Risque :** erreurs sur les émotions, surveillance permanente, données très sensibles.
- **Niveau :** **interdit**. Reconnaître les émotions dans un établissement scolaire est interdit, sauf raison médicale ou de sécurité.
- **Sans IA ?** Des adultes disponibles et formés : CPE, infirmerie, professeurs.

</details>

**Situation C.** Un site d'aide aux devoirs répond à tes questions avec un assistant conversationnel.

<details>
<summary>Pistes de réponse</summary>

- **Apport :** une explication à toute heure, reformulée à ta demande.
- **Risque :** des erreurs dites avec assurance ; tu recopies sans comprendre.
- **Niveau :** **transparence**. Le site doit te dire que tu parles à une machine.
- **Sans IA ?** Le manuel, un camarade, ton professeur. Et dans tous les cas : vérifier, puis refaire sans aide.

</details>

## 5. Les métiers et les formations

L'IA n'est pas un métier à part : c'est un outil de plus dans des métiers techniques.

- **Technicien·ne en maintenance prédictive ou en instrumentation :** installe les capteurs, vérifie les mesures, interprète les alertes.
- **Développeur·se ou ingénieur·e en systèmes embarqués :** fait tourner un petit modèle dans une carte électronique, avec peu de mémoire et peu d'énergie.
- **Data analyst, data scientist, ingénieur·e machine learning :** prépare les données, entraîne et teste les modèles.
- **Roboticien·ne, automaticien·ne :** programme des machines qui s'adaptent à leur environnement.
- **Spécialiste en cybersécurité, juriste du numérique, designer d'interfaces :** protège les systèmes, vérifie le respect des règles, rend les outils compréhensibles.

### Après le bac STI2D

- **BTS CIEL** (cybersécurité, informatique et réseaux, électronique), en 2 ans.
- **BUT GEII, BUT Informatique, BUT Science des données**, en 3 ans.
- **Classe prépa TSI**, puis école d'ingénieurs.
- **Licence d'informatique**, ou école d'ingénieurs dès le bac.

Aucune de ces formations n'est « 100 % IA ». Ce qui te servira partout : les maths, la physique, la programmation, l'anglais technique et l'esprit critique.

**Où chercher :** les sites publics d'orientation **Onisep** (https://www.onisep.fr/) et **Parcoursup** (https://www.parcoursup.gouv.fr/). Ces adresses et le contenu des formations peuvent changer d'une année sur l'autre : vérifie toujours sur le site officiel. Tu peux aussi en parler à ton professeur principal ou au psychologue de l'Éducation nationale (PsyEN) de ton lycée.

## Ce qu'il faut retenir

- L'IA apporte de vrais gains, mais elle dépend de données fiables et peut se tromper.
- En Europe, la loi encadre les usages selon leur risque : le même outil peut être banal ou interdit selon ce qu'on en fait.
- L'IA consomme de l'énergie, de l'eau et du matériel : le bon outil pour le bon problème.
- Les métiers de l'IA sont d'abord des métiers techniques. Les bases que tu apprends en STI2D en font partie.

---

Précédent : [1. Défi réseau de neurones](01-defi-reseau-de-neurones.md) · [Sommaire](README.md) · Suivant : [3. Comment fonctionne un agent ?](03-comment-fonctionne-un-agent.md)
