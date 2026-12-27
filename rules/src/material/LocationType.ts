export enum LocationType {
  PlayerBoard = 1,
  DistinctionsDeck,
  Tavern,
  Age1Deck,
  Age2Deck,
  HeroesDeck,
  Treasure,
  Hand,
  Discard,
  Army,
  CommandZone,
  Table,
  Coin,
  Grade,
  PlayerReminder,

  // Thingvellir
  Camp,
  /** id: the age of the cards */
  CampDeck,
  /** The doubles of Olwyn and Gullinbursti wait here until someone brings them */
  Reserve,

  // Idavoll
  MythologyDeck,
  /** parent: the index of the card */
  OnCard,
  /** Under a giant. parent: the index of the giant */
  Captured
}
