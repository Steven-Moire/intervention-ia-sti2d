# 1. Défi : dompter un réseau de neurones

**Objectif :** reprendre la démo de la présentation et aller plus loin, à ton rythme : un problème plus dur, des indices mieux choisis, et le piège de l'apprentissage par cœur.
**Durée :** 30 à 45 minutes.
**Niveau :** facile. Il suffit d'avoir vu la diapositive « Un réseau : des couches de neurones ».
**Sur téléphone :** oui, sans compte (plus confortable sur un ordinateur ou une tablette).

> **Avant de commencer.** On utilise TensorFlow Playground, un site gratuit, sans compte et sans téléchargement, créé par Daniel Smilkov et Shan Carter : https://playground.tensorflow.org/. Le site est en anglais : le petit lexique en bas de la fiche t'aide. D'autres simulateurs du même genre existent, et le défi marche aussi avec eux.

## Rappel : le fil rouge wifi

Chaque point est une mesure prise dans une salle. **Bleu** : le wifi passe. **Orange** : pas de réseau. Le réseau reçoit seulement deux nombres par mesure : **X₁** (la position de gauche à droite) et **X₂** (la position de bas en haut). Ce sont ses **indices** (« features »).

En classe, avec la box au centre, il a suffi d'**une couche cachée de 4 neurones** pour entourer la zone couverte.

Le départ est aléatoire : tes chiffres ne seront jamais exactement ceux de la fiche. Si ton réseau reste bloqué, clique sur ↺ et relance.

## Défi 1 — Une forme plus tordue

1. Dans **DATA**, choisis la **spirale** (en bas à droite). Imagine un couloir qui s'enroule : le wifi ne passe que dans le couloir.
2. Dans **FEATURES**, garde seulement **X₁** et **X₂** cochés.
3. Mets **1 couche cachée de 4 neurones**, puis ▶.

**Question :** la Loss descend-elle ? Le fond suit-il la spirale ?

4. ↺, puis passe à **3 couches de 8 neurones**. ▶ et attends : plusieurs centaines d'epochs, parfois plus de 1 000.

**Ce que tu devrais voir :** avec 4 neurones, la Loss reste haute (autour de 0,4). Avec 3 couches, elle finit par tomber près de 0. Une forme plus tordue demande un réseau plus **profond** : c'est le « deep » de « deep learning ».

## Défi 2 — Donner de meilleurs indices

1. Reviens à **1 couche de 4 neurones**, toujours sur la spirale.
2. Coche en plus **sin(X₁)** et **sin(X₂)**. Ce sont des indices calculés à l'avance, qui « ondulent ».
3. ▶.

**Question :** pourquoi le petit réseau y arrive-t-il maintenant ?

**L'idée :** quand un humain fournit de bons indices, un petit réseau suffit. Sans eux, ce sont les couches cachées qui doivent fabriquer leurs propres indices. C'est pour ça qu'il en faut plus.

## Défi 3 — Le piège de l'apprentissage par cœur

1. Spirale, **X₁ et X₂ seulement**, **3 couches de 8 neurones**.
2. Monte **Noise** à **50** : on ajoute des mesures ratées, exprès.
3. Baisse **Ratio of training to test data** à **10 %** : le réseau n'apprend que sur peu de mesures, les autres sont gardées pour l'examen.
4. Coche **Show test data**, puis ▶.

**Regarde les deux chiffres sous OUTPUT :**
- **Training loss** : l'erreur sur les mesures qu'il a apprises ;
- **Test loss** : l'erreur sur des mesures qu'il n'a **jamais vues**.

**Ce que tu devrais voir :** la Training loss descend très bas, mais la Test loss reste haute (par exemple 0,04 contre 0,7). Le réseau a appris par cœur ses mesures, erreurs comprises : il se trompera dans la salle d'à côté. C'est le **surapprentissage**.

**Pour aller encore plus loin :** remonte le ratio à 50 %, ou baisse le nombre de neurones. L'écart entre les deux Loss se réduit-il ?

## Petit lexique du site

| Sur le site | En français |
|---|---|
| Epoch | nombre de fois où le réseau a revu tous les exemples |
| Loss (Training / Test) | note d'erreur, sur les exemples appris / sur des exemples jamais vus |
| Features | les indices donnés au réseau |
| Hidden layers, neurons | couches cachées, neurones |
| Learning rate | taille du pas de correction : trop grand, il saute par-dessus la bonne réponse |
| Activation (Tanh, ReLU…) | façon dont le neurone arrondit sa réponse. Essaie ReLU sur la spirale : souvent plus rapide |
| Regularization | frein qui empêche d'apprendre par cœur |
| Batch size | nombre d'exemples regardés avant chaque correction |
| Noise | mesures ratées ajoutées exprès |
| Classification / Regression | ranger dans une case / prédire un nombre |

## Ce qu'il faut retenir

- Un réseau ne « comprend » pas la forme : il ajuste ses poids pour réduire son erreur.
- Problème plus dur : plus de couches, ou de meilleurs indices.
- Une erreur basse sur les exemples appris ne prouve rien : on juge un réseau sur des exemples **qu'il n'a jamais vus**.

---

[Sommaire](README.md) · Suivant : [2. Comment fonctionne un agent ?](02-comment-fonctionne-un-agent.md)
