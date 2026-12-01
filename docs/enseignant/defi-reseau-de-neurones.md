# Fiche enseignant — Un réseau de neurones qui apprend la couverture wifi

**Durée :** 30 minutes · **Public :** 1re STI2D, terminale SIN · **Réutilisable sans l'intervenant.**

**Objectif :** distinguer un **seuil écrit à la main** d'une **règle apprise à partir de mesures**, et placer les deux dans le bloc « Traiter » de la chaîne d'information.

**Prérequis :**
- Élèves : la chaîne d'information (acquérir, traiter, communiquer) et une structure « si… alors… ». Avoir suivi l'intervention aide, sans être nécessaire.
- Enseignant : aucune connaissance en IA. Prévoir 10 minutes pour essayer le site une fois avant la séance.

**Matériel :**
- Un vidéoprojecteur.
- Un téléphone ou un ordinateur pour deux élèves, avec un navigateur. **Aucun compte élève, aucune installation.**
- TensorFlow Playground, simulateur gratuit en ligne (en anglais), créé par Daniel Smilkov et Shan Carter :
  [lien avec le bon réglage de départ](https://playground.tensorflow.org/#dataset=circle&networkShape=&activation=tanh&learningRate=0.03&noise=0&x=true&y=true) (cercle, X₁ et X₂, aucune couche cachée). D'autres simulateurs du même genre existent.
- Plan B sans réseau : tout se fait au tableau (voir « Version tableau » en bas).

## Déroulé

| Temps | Phase | Ce qu'on fait |
|---|---|---|
| 0–5 min | Situation | Au tableau : **Acquérir** (on mesure le wifi en différents points d'une salle) → **Traiter** (?) → **Communiquer** (une carte « couvert / pas couvert »). Demander : « Comment écrire le bloc Traiter ? » |
| 5–10 min | Seuil à la main | La classe propose une règle, par exemple « si la distance à la box < 3 m, alors couvert ». C'est un **seuil codé par un humain**. Ajouter un mur ou un étage : la règle ne tient plus, et on ne sait pas l'écrire. |
| 10–18 min | Apprendre à partir de mesures | En binômes, ouvrir le lien. Chaque point est une mesure : bleu = le wifi passe, orange = pas de réseau. ▶ avec **0 couche cachée** : le fond reste coupé en deux, la Loss (note d'erreur) reste vers 0,5. ↺, puis le **+ de HIDDEN LAYERS** (une couche de 2 neurones apparaît), puis **2 fois le + au-dessus de « 2 neurons »** pour en avoir 4. ▶ : en quelques secondes, une tache bleue entoure le centre et la Loss tombe presque à 0. |
| 18–25 min | Le lien qui fait tilt | ↺, revenir à **0 couche cachée** (bouton −), puis cocher **X₁² et X₂²** en plus dans FEATURES. ▶ : un seul neurone y arrive, Loss presque à 0. On lui a donné la distance à la box, exactement comme l'humain l'avait fait au tableau. |
| 25–30 min | Bilan | Faire écrire la trace écrite. Dire la limite : une erreur basse sur les mesures apprises ne prouve pas que le réseau marche ailleurs. |

Le départ est aléatoire : si le réseau reste bloqué, ↺ et relancer. Repères mesurés sur le site (déc. 2026, environ 1 000 epochs) : 0 couche avec X₁, X₂ → Loss ≈ 0,5 ; 0 couche avec X₁², X₂² → Loss ≈ 0,00.

## Questions à poser et réponses attendues

| Question | Réponse attendue |
|---|---|
| Où se place l'IA dans la chaîne d'information ? | Dans **Traiter**. Acquérir et Communiquer ne changent pas. |
| Pourquoi ça échoue sans couche cachée ? | Un neurone seul ne trace qu'une **droite**, et une droite ne peut pas entourer la box. |
| Avec 4 neurones, pourquoi ça marche ? | Chaque neurone trace sa droite, le neurone de sortie combine leurs avis : 4 droites peuvent entourer la box. |
| Le réseau sait-il ce qu'est une box ? | Non. Il ajuste ses **poids** pour réduire son erreur, c'est tout. |
| Pourquoi X₁² et X₂² suffisent-ils à un seul neurone ? | X₁² + X₂² donne la distance à la box (au carré) : un humain a fourni le bon indice. Sans lui, ce sont les couches cachées qui fabriquent leurs indices. |
| Seuil à la main ou modèle appris : lequel choisir ? | Le seuil quand la règle est connue et simple. Le modèle appris quand la règle est inconnue ou trop compliquée, **à condition** d'avoir assez de mesures fiables. |
| La Loss est à 0 : c'est gagné ? | Non. Il faut le tester sur des mesures **qu'il n'a jamais vues**, comme on vérifie un capteur ailleurs que sur ses points d'étalonnage. |

## Trace écrite

> Un **seuil**, c'est une règle écrite par un humain. Un **modèle appris**, c'est une règle trouvée par la machine à partir de mesures. Les deux se placent dans le bloc **Traiter** de la chaîne d'information.

## Lien avec la chaîne d'information STI2D

| Bloc | Version « seuil » | Version « modèle appris » |
|---|---|---|
| Acquérir | mesure de position ou de signal | identique |
| Traiter | `si distance < 3 m alors couvert` | réseau de neurones entraîné sur des mesures |
| Communiquer | carte de couverture, voyant | identique |

Même schéma qu'un projet de terminale SIN (capteur + microcontrôleur + affichage). Exemple industriel : un accéléromètre sur un moteur, un modèle appris qui reconnaît une vibration anormale, une alerte au technicien. Le modèle peut tourner sur un serveur, un PC industriel ou directement sur le microcontrôleur.

## Version tableau (sans réseau)

Dessiner une box au centre, des points bleus autour et un anneau de croix plus loin. Montrer qu'une seule droite ne les sépare pas, puis que 4 droites forment un carré qui entoure les points : 4 droites = 4 neurones. Enfin, tracer un cercle autour de la box : c'est la règle « distance < 3 m », celle qu'un seul neurone trouve si on lui donne la distance.

## Pour prolonger

La fiche élèves [« Défi : dompter un réseau de neurones »](../aller-plus-loin/01-defi-reseau-de-neurones.md) propose trois défis en autonomie : une forme en spirale, de meilleurs indices, et le piège de l'apprentissage par cœur. Son petit lexique traduit les termes anglais du site.
