import { MaterialMoveBuilder } from '@gamepark/rules-api'
import type { View } from './tableState'

/**
 * The windows someone opens to look at something, in front of the whole table. They are helps, not views: the table does not change behind them,
 * and they stay as they are while the others play. See modals for what they display. No rule has these ids
 */
export enum Modal {
  Heroes = 1001,
  Distinctions,
  /** Everything that was discarded */
  Discard,
  /** What the expansions of the game add */
  Expansions,
  /** The armies of all the players, class by class */
  Armies
}

export const openModal = (modal: Modal) => MaterialMoveBuilder.displayRulesHelp(modal)

/** The buttons beside the table: the treasure lies on it, the others open in front of it */
export type ButtonId = Modal | View.Treasure
