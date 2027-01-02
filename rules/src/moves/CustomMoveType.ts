export enum CustomMoveType {
  TradeCoins = 1,
  /** Do not use a power now, or enroll the mercenaries after everybody else */
  Pass,
  /** data: the index of the coin, and what it gains */
  TransformCoin,
  EnrollFirst,
  /** data: the indexes of the two cards */
  SwapCards,
  /** data: the hero given back, then the one recruited */
  SwapHeroes
}
