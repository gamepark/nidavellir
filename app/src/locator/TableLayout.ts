import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { DwarfType, dwarfTypes } from '@gamepark/nidavellir/cards/DwarfType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { fitTableHeight, getScreen } from '@gamepark/react-game'
import { sumBy } from 'es-toolkit'
import { getLandscapeHeight } from './landscapeHeight'
import { getLandscapePlaces } from './landscapePlaces'
import { cardRatio, Places, Point, Rect } from './places'
import { getPortraitPlaces, portraitHeights, portraitWidth } from './portraitPlaces'
import { countCoinChoices, getNeededView, getOpenTavern, getOpenView, getQueue, getSeats, getSelectedCoin, getShownPlayer, getSwappedCard, isArmyAsked, isCampOpen, isChoosingCoin, isGemShowcase, isLateBidding, isOnlyPouch, isPlacingBids, isWholeArmy, TableContext } from './tableState'

export * from './tableState'
export { cardRatio, center } from './places'
export type { Point, Rect } from './places'

/** Kept: the same screen gives the same places */
const allPlaces = { portrait: new Map<number, Places>(), landscape: new Map<number, Places>() }

/** The places for the screen as it is held now */
export const getPlaces = (): Places => {
  const screen = getScreen()
  const isPortrait = screen.orientation === 'portrait'
  const height = isPortrait ? fitTableHeight(screen, portraitWidth, portraitHeights) : getLandscapeHeight()
  const places = allPlaces[screen.orientation]
  if (!places.has(height)) places.set(height, isPortrait ? getPortraitPlaces(height) : getLandscapePlaces(height))
  return places.get(height)!
}

/** On a vertical screen, the taverns give way to an army */
export const isTavernHidden = (tavern: Tavern, context: TableContext) => !!getPlaces().getTavern(tavern, context).isHidden

/** On a full line, the cards are centered. On the open tavern, the cards left stay where they are: nothing slides under the pointer */
export const getTavernCardPosition = (tavern: Tavern, index: number, context: TableContext): Point => {
  const { cards } = getPlaces().getTavern(tavern, context)
  const line = Math.floor(index / cards.perLine)
  const inLine = Math.min(cards.perLine, getSeats(context) - line * cards.perLine)
  return { x: cards.x + ((index % cards.perLine) - (inLine - 1) / 2) * cards.gap.x, y: cards.y + line * cards.gap.y }
}

/** Five places at the camp: the cards left stay where they are */
export const getCampCardPosition = (index: number, context: TableContext): Point | undefined => {
  const camp = getPlaces().getCamp(context)
  if (!camp) return
  const { cards } = camp
  const line = Math.floor(index / cards.perLine)
  const inLine = Math.min(cards.perLine, campSize - line * cards.perLine)
  return { x: cards.x + ((index % cards.perLine) - (inLine - 1) / 2) * cards.gap.x, y: cards.y + line * cards.gap.y }
}

const campSize = 5

export const getQueueCoinPosition = (player: PlayerId, context: TableContext): Point | undefined => {
  const { getQueue: getQueueRect, queueCoin } = getPlaces()
  const rect = getQueueRect(context)
  if (!rect) return
  const queue = getQueue(context)
  const cell = rect.width / queue.length
  return { x: rect.x + (queue.indexOf(player) + 0.5) * cell, y: rect.y + queueCoin.top + queueCoin.size / 2 }
}

/** The coin lies in the medallion of the sign */
export const getSignCoin = (tavern: Tavern, context: TableContext) => {
  const { sign } = getPlaces().getTavern(tavern, context)
  const size = sign.width * 0.6
  return { x: sign.x + sign.width / 2, y: sign.y + sign.width * 0.29 + size / 2, size }
}

/** The five classes, then the neutral heroes */
export const armyColumns = [...dwarfTypes, DwarfType.Neutral]
export const pennantPoint = 2.7

export const getColumnRect = (type: DwarfType, context: TableContext): Rect => {
  const { x, y, bottom, columnWidth, columnGap, neutralGap, neutralWidth = columnWidth } = getPlaces().getArmy(context)
  const left = x + armyColumns.indexOf(type) * (columnWidth + columnGap)
  if (type === DwarfType.Neutral) return { x: left + neutralGap - columnGap, y, width: neutralWidth, height: bottom - y }
  return { x: left, y, width: columnWidth, height: bottom - y }
}

/** The grades printed on a card are this far apart, for a width of 1 */
const gradeRatio = 0.235

/**
 * The distance between two grades. It is the same in the five classes, at any time: a line of grades is a line on the screen.
 * The neutral cards never make a line: they come closer when there is no room.
 */
export const getGradeStep = (type: DwarfType, count: number, context: TableContext) => {
  const { y, bottom, header, cardWidth } = getPlaces().getArmy(context)
  const step = cardWidth * gradeRatio
  const isNeutral = type === DwarfType.Neutral
  if (!isNeutral && !isWholeArmy(context)) return step
  // At least the top of the last card is on the screen
  const room = bottom - y - header - 0.5 - cardWidth * cardRatio * 0.42
  return Math.min(step, room / Math.max(1, (isNeutral ? count : getLongestColumn(context)) - 1))
}

const getLongestColumn = (context: TableContext) => {
  const army = new Army(context.rules.game, getShownPlayer(context))
  return Math.max(...dwarfTypes.map((type) => army.countGradesOfType(type, true)))
}

/** The bottom of the grades, from the top of the column */
export const getGradesHeight = (type: DwarfType, count: number, context: TableContext) => getPlaces().getArmy(context).header + 0.4 + count * getGradeStep(type, count, context)

/** Where to click to see the whole army: above it on a wide screen. On a vertical one, an army that already has the place of the taverns only needs it when some of its cards are under the bottom */
export const getWholeArmyButton = (context: TableContext): Rect | undefined => {
  const { isPortrait, getArmy } = getPlaces()
  const { y, bottom, header, cardWidth, isFolded } = getArmy(context)
  if (isFolded || isWholeArmy(context)) return
  const longest = getLongestColumn(context)
  // The heroes and what comes with the expansions count too, even without a single dwarf
  const player = getShownPlayer(context)
  const command = sumBy([MaterialType.Card, MaterialType.Distinction], (type) => context.rules.material(type).location(LocationType.CommandZone).player(player).length)
  if (!longest && !command) return
  const neutral = getColumnRect(DwarfType.Neutral, context)
  if (!isPortrait) return { x: neutral.x + neutral.width - 20, y: y - 4, width: 20, height: 4 }
  const commandBottom = command ? y + header + 0.4 + cardWidth * (cardRatio + (command - 1) * gradeRatio) : 0
  if (isArmyAsked(context) && Math.max(commandBottom, y + getGradesHeight(DwarfType.Blacksmith, longest, context)) <= bottom) return
  return { x: neutral.x + neutral.width - 26, y: bottom - 5, width: 26, height: 4.4 }
}

/** The pennant of a class goes past its last card, even under the bottom of the table: a tall screen shows more */
export const getPennantHeight = (type: DwarfType, count: number, context: TableContext) => {
  const { y, bottom, header, cardWidth, isFolded } = getPlaces().getArmy(context)
  if (isFolded) return bottom - y - 0.5
  return header + (count ? 0.4 + cardWidth * cardRatio + (count - 1) * getGradeStep(type, count, context) : 6) + pennantPoint + 1
}

/** The center and the width of a card in its column. Under a folded army, the cards are behind the header */
export const getArmyCardPlace = (type: DwarfType, index: number, count: number, context: TableContext, column = 0): Point & { width: number } => {
  const { header, cardWidth, isFolded } = getPlaces().getArmy(context)
  const { x, y, width } = getColumnRect(type, context)
  if (isFolded) return { x: x + width / 2, y: y + 2, width: 2 }
  // Two columns of cards in a wide command zone
  const columns = Math.round(width / (cardWidth + 1))
  const center = columns > 1 ? x + ((column + 0.5) * width) / columns : x + width / 2
  return { x: center, y: y + header + 0.4 + (cardWidth * cardRatio) / 2 + index * getGradeStep(type, count, context), width: cardWidth }
}

export const isArmyFolded = (context: TableContext) => !!getPlaces().getArmy(context).isFolded

export const getPouchPosition = (space: PlayerBoardSpace, context: TableContext) => getPlaces().getPouchCoin(space === PlayerBoardSpace.Pouch1 ? 0 : 1, context)

/** The command zone has two columns of cards: the heroes and the distinctions, then what comes with the expansions */
export const isCommandZoneWide = (context: TableContext) => getPlaces().getArmy(context).neutralWidth !== undefined

/** A card that stops on its way is in front of the table */
export const stageDepth = 30

/** The gems over the taverns, one per player, above their names */
export const getGemShowcase = ({ rules }: TableContext) => {
  const { table, isPortrait } = getPlaces()
  const cell = isPortrait ? 22 : 26
  const width = rules.players.length * cell
  const panel: Rect = { x: (table.xMin + table.xMax - width) / 2, y: isPortrait ? 34 : 19, width, height: 29 }
  return { panel, getGem: (player: PlayerId): Point => ({ x: panel.x + (rules.players.indexOf(player) + 0.5) * cell, y: panel.y + 12.5 }), scale: 2.5 }
}

/** What moves the pieces without moving them in the game: the locators depend on it */
export const getLayoutKey = (context: TableContext) => {
  const openTavern = getOpenTavern(context)
  return [
    getPlaces().table.yMax,
    getPlaces().isPortrait,
    context.rules.players.length,
    openTavern,
    isCampOpen(context),
    getNeededView(context),
    isOnlyPouch(getShownPlayer(context), context),
    getOpenView(context),
    isGemShowcase(context),
    getShownPlayer(context),
    isArmyAsked(context),
    isWholeArmy(context) && getLongestColumn(context),
    isChoosingCoin(context),
    countCoinChoices(context),
    isLateBidding(context),
    isPlacingBids(context),
    getSelectedCoin(context),
    getSwappedCard(context),
    context.rules.game.rule?.id,
    openTavern === undefined ? undefined : getQueue(context)
  ]
}
