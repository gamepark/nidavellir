import { RuleStep } from '@gamepark/rules-api'
import { RuleId } from './RuleId'
import { Card } from '../cards/Cards'
import { DwarfType } from '../cards/DwarfType'

export enum Memory {
  Tavern = 1,
  PreviousRule,
  Recruitments,
  DiscardedCoin,
  Age,
  Round,
  Trade,
  TransformBonus,
  TransformedCoinItemLocation,
  Dagda,
  Effect,
  YludPlayed,
  DrawCard,
  TotalCoinValue,
  MaxCoinId,

  // Expansions. Thingvellir and Idavoll are true when they are in the game
  Thingvellir,
  Idavoll,
  /** What remains to be done by the active player: the last one comes first */
  Pending,
  /** Someone has already been to the camp for the current tavern */
  CampVisited,
  /** The heroes that do not count when a line of grades is completed */
  FreeHeroes,
  /** The next exchange of this player gives back the lowest coin */
  Zolkur,
  /** The values of the coins of a player, without the exchange coin. Everybody saw them come: only their place is hidden */
  CoinValues,
  /** The players who still have mercenaries to enroll, in order */
  Enrollment,
  BrisingamensPlayed,
  /** Who played the card that makes the others discard */
  EffectPlayer,
  /** The bonuses still to give, and the coins that already got theirs */
  CoinTransformations,
  DiscardCount,
  SpecialCard
}

export type PreviousRule = RuleStep

export type DiscardedCoin = {
  tavern: number
  id: number
}

export type Effect = RuleId

export type Dagda = {
  index: number
  type: DwarfType
}

/** An effect that waits for its turn */
export type Pending = {
  id: RuleId
  /** For a coin */
  bonus?: number
  /** This hero does not count when a line of grades is completed */
  free?: boolean
  /** The special card to place */
  card?: Card
}

export type CoinTransformations = {
  bonuses: number[]
  coins: number[]
}

export type DrawCard = {
  draw: number
  keep: number
  age: number
}
