# Nidavellir : proposition de refonte de l'interface

Statut : **à valider**. Seule la maquette existe, rien n'est codé dans le jeu.
Maquette : `docs/maquettes/` (commande de construction en tête de `build.mjs`).

## 1. Ce qui change, ce qui ne change pas

Les règles ne changent pas : le jeu est en production (version 1.2.3), les parties en cours doivent rester jouables.
Tout se passe dans `app/` : lieux à l'écran, panneaux, thème, aides, décompte.

**Principe : un écran, une décision.** L'écran montre ce qui sert à la décision du moment, le reste s'ouvre à la demande.

## 2. Écran par écran

| Moment | À l'écran | Rien d'autre que |
|---|---|---|
| Miser | Les trois tavernes, la pièce sur l'enseigne, vos pièces | Votre armée en une ligne, les joueurs, trois boutons |
| Prendre une carte | La taverne en cours, l'ordre de choix, le gain en points sous chaque carte | Votre armée, où la carte va aller |
| Recruter un héros | Les héros disponibles, la fiche du héros touché | |
| Améliorer une pièce | Chaque pièce et ce qu'elle devient, le Trésor | |
| Voir une armée | L'armée, les pièces connues, ce qui manque pour le prochain héros | Le bouton Barème |

Les pièces cachées d'un adversaire restent cachées partout.

### Ordinateur et téléphone ne se ressemblent pas

| | Ordinateur | Téléphone vertical |
|---|---|---|
| Tavernes | Côte à côte ; la taverne en cours grandit sur place | Empilées ; la taverne en cours prend l'écran |
| Votre armée | Toujours devant vous, à la même place | Une ligne, qui s'ouvre d'un toucher |
| Aide au choix | Survoler une carte éclaire sa colonne et son gain | Le gain est écrit sous la carte |

## 3. Où va le matériel

- **Plateau joueur** : il quitte la table. Ses enseignes portent les mises, les points sont calculés, et le plateau
  imprimé ne sort que pour lire le barème des Chasseurs et des Forgerons.
- **Héros, Trésor, distinctions** : trois boutons pendant les mises, ouverts d'eux-mêmes au moment du choix.
- **Armées adverses** : nom, gemme et score. Toucher un joueur ouvre son armée.

Écarté : le plateau joueur affiché en grand (il encombre et n'aide pas à décider), la table en perspective, la rue des
tavernes.

## 4. Dépendance

Le portrait utilise le mode portrait du framework (`gamepark/react-game`, PR #169), ni fusionné ni publié à ce jour.
Le paysage peut avancer sans lui.

## 5. Lots

1. Table en paysage : tavernes, mises, armée en une ligne, de 2 à 5 joueurs.
2. Panneaux, vue d'une armée, barème, thème.
3. Révélation des mises, choix d'un héros, amélioration d'une pièce, distinctions.
4. Portrait.
5. Décompte, aides, tutoriel (ses bulles pointent des éléments qui bougent).
6. Traductions, une fois les textes français validés.

## 6. Direction retenue, à valider sur la maquette

**La table large, la nuit.** Les trois tavernes côte à côte, l'armée devant soi à une place fixe, les enseignes pendues
à leurs chaînes et éclairées par en dessous. Le décor est l'illustration de la couverture, assombrie mais lisible : on
doit toujours reconnaître le dragon et la montagne, sinon on retombe sur le fond presque noir du jeu actuel.

Écartées : la rue avec l'armée en une ligne (on ne voit plus son armée), le grand tableau (trop dense), une taverne à la
fois (on ne compare plus les trois).

À tester en premier dans le vrai jeu : 5 joueurs en fin de partie, où les cartes passent sur deux rangées et où les
dernières cartes de l'armée sont coupées en bas.
