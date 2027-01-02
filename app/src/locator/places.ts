import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { ButtonId } from './Modal'
import { TableContext } from './tableState'

export type Rect = { x: number; y: number; width: number; height: number }
export type Point = { x: number; y: number }
export type Round = Point & { size: number }

export const center = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 })

export const cardRatio = 8 / 5.4
export const signRatio = 1.08
export const campSignRatio = 0.71
export type TavernLayout = {
  area: Rect
  sign: Rect
  cardWidth: number
  /** The center of the first line of cards */
  cards: Point & { perLine: number; gap: Point }
  isOpen: boolean
  isBehind: boolean
  isHidden?: boolean
  /** Only the sign, to place a coin: the cards are not displayed */
  isSignOnly?: boolean
}

/** The camp of Thingvellir: 5 cards beside the taverns, or only its sign when nobody can go there any more */
export type CampLayout = {
  sign: Rect
  /** Not when only the sign is left */
  area?: Rect
  /** Tells that this is the other choice, where the camp is below the tavern */
  title?: Rect
  cardWidth: number
  cards: Point & { perLine: number; gap: Point }
}

export type ArmyLayout = {
  x: number
  y: number
  bottom: number
  columnWidth: number
  columnGap: number
  /** The neutral heroes and the distinctions stand apart: they are not a class, and never make a line */
  neutralGap: number
  /** Larger with an expansion on a wide screen: two columns of cards */
  neutralWidth?: number
  header: number
  cardWidth: number
  /** Only the headers of the columns are seen */
  isFolded?: boolean
}

/** Where everything lies on the table. There is one for a horizontal screen, and one for each height of vertical screen */
export type Places = {
  isPortrait: boolean
  table: { xMin: number; xMax: number; yMin: number; yMax: number }
  getTavern(tavern: Tavern, context: TableContext): TavernLayout
  getCamp(context: TableContext): CampLayout | undefined
  /** Next to the sign of the open tavern: the coins of everybody, in the order they will play */
  getQueue(context: TableContext): Rect | undefined
  queueCoin: { size: number; top: number }
  getArmy(context: TableContext): ArmyLayout
  /** The coins in hand and in the pouch of the player displayed */
  hasCoins(context: TableContext): boolean
  getPouchCoin(index: number, context: TableContext): Round
  getHandCoin(index: number, count: number, player: PlayerId | undefined, context: TableContext): Round
  /** Under the coins in hand, while the bids are placed */
  getTray(context: TableContext): Rect | undefined
  getPouchLabel(context: TableContext): Rect | undefined
  getHand(context: TableContext): Rect
  /** Above the army of a player, when it takes the place of the taverns */
  getArmyTitle(context: TableContext): Rect | undefined
  getPanel(player: PlayerId, context: TableContext): Rect
  /** From the bottom left corner of the panel */
  gem: Point & { scale: number }
  getViewButton(view: ButtonId, context: TableContext): Rect
  piles: { deck: Point; discard: Point; cardWidth: number }
  /** Where a card can be dropped to discard it */
  getDiscardArea(context: TableContext): Rect
  /** What opens in front of a part of the table only, while the rest of it can still be played */
  panels: {
    /** The treasure when you only look at it: it leaves all that you play with in sight */
    getTreasure(context: TableContext): Rect
    /** A question about the cards of the taverns: they stay in sight, and it takes the place of your coins */
    getUnderTaverns(context: TableContext): Rect
    /** A question about your army: it takes the place of the taverns */
    getOverTaverns(context: TableContext): Rect
  }
}

/** A tavern without its cards: they are hidden behind the sign */
export const getSignOnly = (sign: Rect): TavernLayout => ({
  area: sign,
  sign,
  cardWidth: 4,
  cards: { ...center(sign), perLine: 5, gap: { x: 0, y: 0 } },
  isOpen: false,
  isBehind: false,
  isSignOnly: true
})
