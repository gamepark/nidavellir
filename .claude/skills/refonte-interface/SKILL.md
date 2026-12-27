---
name: refonte-interface
description: Démarche pour refondre complètement l'interface d'un jeu Game Park, mode portrait compris (état des lieux, maquette jouable, validation, développement par lots). À utiliser quand on demande une refonte, un redesign, une nouvelle interface ou un mode portrait pour un jeu existant.
---

# Refondre l'interface d'un jeu Game Park

Complète le skill `game-park`, qui dit comment coder. Celui-ci dit dans quel ordre décider.
Exemples : `docs/` de `gamepark/the-hunger` (branche `v2`) et `docs/` de `gamepark/nidavellir`.

## 1. État des lieux

- Lancer le jeu actuel et le capturer : 2 joueurs et maximum, ordinateur, téléphone couché, téléphone vertical.
- Mesurer (largeur d'une carte en pixels, distance entre deux choses qu'on compare). « C'est petit » ne suffit pas.
- Lire le livret : le matériel, sa disposition sur la table, les moments de jeu.
- Lire `rules/package.json`. À partir de 1.0.0, les règles et les enums ne bougent pas : la refonte reste dans `app/`.

## 2. Un écran, une décision

Pour chaque moment du jeu, écrire **avant** de dessiner : quelle décision prend le joueur, et de quoi a-t-il besoin pour
la prendre ? Seul cela est affiché. Le reste s'ouvre à la demande, ou de lui-même quand il devient utile.

- « C'est dans la boîte » n'est pas une raison d'afficher en permanence. Refusé sur Nidavellir : le plateau joueur en
  grand, avec les héros, le Trésor et les distinctions toujours visibles.
- Garder du matériel ce qui sert et se reconnaît (les enseignes de taverne, qui portent les mises), et dire où passe le
  reste. Un élément retiré sans explication donne l'impression d'avoir été perdu.
- Remplacer une table à consulter par le résultat : le gain en points sous chaque carte vaut mieux qu'un barème.
- L'ordinateur n'est pas un téléphone élargi : utiliser la largeur, garder une table stable où rien ne change de place,
  et se servir du survol. Le téléphone enchaîne des écrans courts. Dessiner les deux séparément.
- Le vide est utile : il laisse voir le décor et montre où regarder.

## 3. Maquette jouable

Une page HTML autonome, avec les vraies images, ordinateur et téléphone vertical côte à côte.

- **Trois directions vraiment différentes** : l'organisation change, pas seulement les couleurs. Plus une recommandation.
- Des boutons pour changer de moment, de nombre de joueurs, et passer à une partie très chargée.
- Des données d'exemple conformes aux règles : points calculés, cartes uniques, informations cachées qui restent cachées.
- Le livret PDF contient souvent des images plus belles que le jeu (couverture, décors). Les extraire.
- Vérifier par script toutes les combinaisons, en mesurant chaque carte et pas seulement les cadres. Puis regarder les pires cas.

Écrire à côté `docs/proposition.md` : ce qui change, les zones paysage et portrait, les dépendances, les lots, les
décisions à prendre.

**S'arrêter là et faire valider.** Ne rien coder dans le jeu avant l'accord sur la direction.

## 4. Développement par lots

1. Table en paysage, à tous les nombres de joueurs.
2. Panneaux, vues, thème.
3. Les moments de choix et de révélation.
4. Portrait, avec le mode portrait du framework (vérifier d'abord qu'il est publié).
5. Décompte, journal, aides, tutoriel.
6. Traductions, à la toute fin.

- Toutes les positions dans un seul module par orientation, d'où les emplacements et les cartes les lisent.
- Après chaque lot : `tsc`, `yarn lint`, une partie entière, et un lien de test essayé sur un vrai téléphone.
- Un retour s'applique tel quel. Une valeur réglée à la main par le développeur ne se retouche plus.
- Si l'affichage demande quelque chose que les règles ne donnent pas, la correction va dans l'app ou le framework,
  jamais dans les règles.
