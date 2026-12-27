# Thingvellir et Idavoll : proposition

Statut : **à valider**. Rien n'est codé dans le jeu.
Maquette jouable, découpage et questions : `docs/maquettes/extensions/` (`index.html`, `mock.js`, `mock.css`).
Les images se refont avec `images.py`, à partir des fichiers des deux extensions, qui ne sont pas dans le dépôt.

- **Thingvellir** : le Camp est un quatrième lieu, à gauche des tavernes pendant les mises. Il ne reste ouvert ensuite que
  pour le joueur qui peut y aller.
- **Idavoll** : la taverne du Dragon reçoit les cartes Mythologie pendant les trois premiers tours. Un pouvoir se propose au
  moment où il sert, chez son propriétaire, avec un bouton pour le garder.
- **Commandement** : deux rangées sur ordinateur dès qu'une extension est jouée, un écran à part sur téléphone.
- **Sans extension**, aucune taille, aucune place et aucune règle ne change.
- **Écran de chargement** : boîtes des extensions, barre de progression, bouton « Recharger ». Une seule modification de
  `gamepark/react-game`, à demander d'abord, à part des PR #169 et #170.
