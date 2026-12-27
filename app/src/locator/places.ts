import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { TableContext, View } from './tableState'

export type Rect = { x: number; y: number; width: number; height: number }
export type Point = { x: number; y: number }
export type Round = Point & { size: number }

export const center = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 })

export const cardRatio = 8 / 5.4
export const signRatio = 1.08
/** One place per hero of the game, even once it is recruited */
export const heroPlaces = 21

/** From the center of the first piece */
export type Grid = Round & { perLine: number; gap: Point }

export const getGridPlace = ({ x, y, perLine, gap }: Grid, index: number): Point => ({ x: x + (index % perLine) * gap.x, y: y + Math.floor(index / perLine) * gap.y })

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

export type ArmyLayout = {
  x: number
  y: number
  bottom: number
  columnWidth: number
  columnGap: number
  /** The neutral heroes and the distinctions stand apart: they are not a class, and never make a line */
  neutralGap: number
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
  getViewButton(view: View, context: TableContext): Rect
  piles: { deck: Point; discard: Point; cardWidth: number }
  /** Where a card can be dropped to discard it */
  getDiscardArea(context: TableContext): Rect
  stage: {
    heroes: {
      slab: Rect
      grid: Grid
      /** The hero someone reads */
      detail: Rect
      /** Its large card */
      card: Round
    }
    /** With the coins you can choose above it, when you have to */
    /** With nothing to choose, it leaves all that you play with in sight */
    getTreasure(choices: number, context: TableContext): { slab: Rect; choices: Rect & { perLine: number }; title: number; grid: Grid; isBeside?: boolean }
    distinctions: { crown: Rect; getPlaque(index: number): Rect; getCard(index: number): Round }
  }
  drawnCardWidth: number
  getDrawnCards(context: TableContext): Point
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
