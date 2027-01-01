import { Tavern, taverns } from '@gamepark/nidavellir/material/Tavern'
import { ButtonId, Modal } from './Modal'
import { campSignRatio, cardRatio, getSignOnly, Places, Round, signRatio } from './places'
import {
  getFullPouchCells,
  getOpenTavern,
  isLosingCard,
  getRoomAboveArmy,
  getSeat,
  getSeats,
  getShownPlayer,
  hasCamp,
  hasExpansion,
  hasArmySigns,
  isOnlyPouch,
  isPlacingBids,
  isWholeArmy,
  plate,
  TableContext,
  View
} from './tableState'

/** The table is the whole screen in 16/9: 1em is 1% of its height, and the header takes the first 7em */
export const landscapeWidth = 177.8
/** On a screen less wide than 16/9, like a tablet, the table gets higher: the army has the room */
export const landscapeHeights = { min: 93, max: 160 }
const yMin = 7
const margin = 1.8
const mainWidth = 149
const tavernGap = 1.8
const signY = 9.2

/** Before a tavern opens. While you bid, your coins are large below, and the army leaves them the room. By number of cards per tavern */
const bids = {
  3: { sign: 15, top: 2.2, card: 14.4, tray: { y: 52.8, height: 16.6 }, coin: 13.4, army: 71.4 },
  4: { sign: 17, top: 2.6, card: 11.1, tray: { y: 50.8, height: 17.4 }, coin: 14.2, army: 70.2 },
  5: { sign: 11.4, top: 1.2, card: 12.4, tray: { y: 62.6, height: 12.4 }, coin: 9.8, army: 76.6 }
}
/** With the camp of Thingvellir beside them, the taverns are narrower: two lines of cards from 4 players */
const bidsWithCamp = {
  3: { sign: 14, top: 2.2, card: 11.2, tray: { y: 46.5, height: 16.6 }, coin: 13.4, army: 64.6 },
  4: { sign: 11.4, top: 1.2, card: 11.2, tray: { y: 58.6, height: 11.6 }, coin: 9.4, army: 71.6 },
  5: { sign: 11.4, top: 1.2, card: 11.2, tray: { y: 58.6, height: 11.6 }, coin: 9.4, army: 71.6 }
}
const getClosed = (context: TableContext) => (hasCamp(context) ? bidsWithCamp : bids)[getSeats(context) as keyof typeof bids]
const getBids = (context: TableContext) => (isPlacingBids(context) && !isWholeArmy(context) ? getClosed(context) : undefined)

/** The camp, at the left of the taverns. It stays there once it is closed: nothing moves until the next tavern */
const camp = { bids: 32.8, open: 32.4, card: 9.9, openCard: 9.8 }
const getCampWidth = (context: TableContext) => {
  if (!hasCamp(context)) return 0
  return getOpenTavern(context) === undefined ? camp.bids : camp.open
}
/** Where the taverns begin */
const getMainX = (context: TableContext) => margin + (hasCamp(context) ? getCampWidth(context) + tavernGap : 0)

const getUsualArmyTop = ({ rules }: TableContext) => (rules.players.length === 5 ? 66.4 : 61.6)
/** Above the whole army, with the bids of its player */
const armySign = { y: 15.6, width: 12.4, gap: 14 }
const getArmyTop = (context: TableContext) =>
  (isWholeArmy(context) ? (hasArmySigns(context) ? armySign.y + armySign.width * signRatio + 1.6 : 15.6) + getRoomAboveArmy(context, plate.landscape) : (getBids(context)?.army ?? getUsualArmyTop(context)))

const armyX = 21.1
const columnGap = 0.7
const neutralGap = 5
const columnWidth = (margin + mainWidth - armyX - 4 * columnGap - neutralGap) / 6
/** With an expansion, the command zone holds many more cards: it takes two columns */
const getArmyColumns = (context: TableContext) => {
  if (!hasExpansion(context)) return { columnWidth, neutralGap }
  const width = 17.2
  const gap = 2.6
  return { columnWidth: width, neutralGap: gap, neutralWidth: margin + mainWidth - armyX - 5 * width - 4 * columnGap - gap }
}

/** At the left of the army: the coins in hand, above the two places of the pouch */
const handCoinSize = 9.2
const pouchCoinSize = 11.6
const coinsX = 10.4
const pouchLabelHeight = 3.4

/** Once the bids are done, the two coins of the pouch are large, one above the other */
const getOnlyPouchCoin = (index: number, context: TableContext): Round => ({
  x: coinsX,
  y: getArmyTop(context) + pouchLabelHeight + 1 + pouchCoinSize / 2 + index * (pouchCoinSize + 1),
  size: pouchCoinSize
})

const getCoinCell = (cell: number, context: TableContext): Round => ({
  x: coinsX + (cell % 2 ? 4.8 : -4.8),
  y: getArmyTop(context) + handCoinSize / 2 + Math.floor(cell / 2) * (handCoinSize + 0.6) + (cell > 3 ? pouchLabelHeight + 0.6 : 0),
  size: handCoinSize
})

const trayCenter = landscapeWidth / 2

/** On the tray, between the taverns and the army, always in the middle of the screen */
const getTrayCoin = (index: number, count: number, { tray, coin }: (typeof bids)[3]): Round => ({
  x: trayCenter + (index - (count - 1) / 2) * (coin + 2.6),
  y: tray.y + tray.height / 2,
  size: coin
})

const getPouchPlace = (index: number, context: TableContext): Round => ({
  x: coinsX + (index ? 4.8 : -4.8),
  y: getArmyTop(context) + pouchLabelHeight + 1 + handCoinSize / 2,
  size: handCoinSize
})

const panels = { x: 152.9, y: 9.3, width: 23.1 }
/** With five players, they are closer */
const getPanelLine = (players: number) => (players === 5 ? { height: 8.9, gap: 0.7 } : { height: 9.6, gap: 1.2 })
const viewButtons: ButtonId[] = [Modal.Armies, Modal.Heroes, View.Treasure, Modal.Distinctions, Modal.Expansions]

/** The deck and the discard, in the bottom right corner */
const getPiles = (yMax: number) => ({ deck: { x: 159, y: yMax - 8.4 }, discard: { x: 170, y: yMax - 8.4 }, cardWidth: 8.6 })

/**
 * The open tavern is always in the middle of the screen, or of the room the camp leaves, and the other two are at its sides.
 * From a tavern to the next one, two of them change places and the third does not move
 */
const getTavernColumn = (tavern: Tavern, open: Tavern | undefined, mainX: number, allWidth: number, isNarrow: boolean) => {
  if (open === undefined) {
    const width = (allWidth - 2 * tavernGap) / 3
    return { x: mainX + (tavern - 1) * (width + tavernGap), width }
  }
  const smallWidth = isNarrow ? 14.6 : 20
  const right = mainX + allWidth - smallWidth - tavernGap
  const middle = isNarrow ? mainX + allWidth / 2 : trayCenter
  const openWidth = 2 * (right - middle)
  if (tavern === open) return { x: right - openWidth, width: openWidth }
  const isLeft = tavern === taverns.find((other) => other !== open)
  return { x: isLeft ? right - openWidth - tavernGap - smallWidth : right + tavernGap, width: smallWidth }
}

/** @param height The height of the table, under the header */
export const getLandscapePlaces = (height: number): Places => {
  const yMax = yMin + height
  const piles = getPiles(yMax)
  const places: Places = {
    isPortrait: false,
    table: { xMin: 0, xMax: landscapeWidth, yMin, yMax },

    getTavern(tavern, context) {
      if (isWholeArmy(context) && hasArmySigns(context)) {
        const { y, width, gap } = armySign
        const middle = armyX + (5 * columnWidth + 4 * columnGap) / 2
        return getSignOnly({ x: middle + (tavern - 2) * (width + gap) - width / 2, y, width, height: width * signRatio })
      }
      const seats = getSeats(context)
      const open = getOpenTavern(context)
      const isOpen = open === tavern
      const isBehind = open !== undefined && !isOpen
      // The same taverns until one opens, whoever is shown and whether they still have to bid
      const closed = open === undefined ? getClosed(context) : undefined
      const isNarrow = hasCamp(context)
      const mainX = getMainX(context)
      const allWidth = margin + mainWidth - mainX
      const { x, width } = getTavernColumn(tavern, open, mainX, allWidth, isNarrow)
      const signWidth = closed ? closed.sign : isOpen ? 12.4 : 10.2
      const sign = { x: isOpen ? x : x + (width - signWidth) / 2, y: signY, width: signWidth, height: signWidth * signRatio }
      const openCard = Math.min(seats === 5 ? 16 : 19.9, (width - 1.6) / seats - 1.6)
      const cardWidth = closed ? closed.card : isOpen ? openCard : isNarrow ? 6.5 : 8.6
      const perLine = isOpen ? seats : isBehind ? 2 : seats === 5 || (isNarrow && seats === 4) ? 3 : seats
      const gap = { x: cardWidth + (isOpen ? 1.6 : 1), y: cardWidth * cardRatio + (isBehind ? 1 : 0.8) }
      const top = sign.y + sign.height + (closed ? closed.top : 2.6)
      const lines = Math.ceil(seats / perLine)
      const cardHeight = cardWidth * cardRatio
      return {
        area: { x, y: top - 1, width, height: gap.y * (lines - 1) + cardHeight + 2 + (isOpen ? 4 : 0) },
        sign,
        cardWidth,
        cards: { x: x + width / 2, y: top + cardHeight / 2, perLine, gap },
        isOpen,
        isBehind,
        isHidden: isWholeArmy(context)
      }
    },

    getCamp(context) {
      if (!hasCamp(context) || isWholeArmy(context)) return
      const width = getCampWidth(context)
      const isOpen = getOpenTavern(context) !== undefined
      const card = isOpen ? camp.openCard : camp.card
      const signWidth = isOpen ? 14 : 17
      const top = isOpen ? 21.4 : 21.2
      // Under each card, the button that takes it
      const gap = { x: card + (isOpen ? 1.2 : 1), y: card * cardRatio + (isOpen ? 5 : 0.8) }
      return {
        sign: { x: isOpen ? margin : margin + (width - signWidth) / 2, y: isOpen ? 8.4 : 7.4, width: signWidth, height: signWidth * campSignRatio },
        area: { x: margin, y: top - 1.2, width, height: 2 * gap.y + (isOpen ? 0.8 : 1.6) },
        cardWidth: card,
        cards: { x: margin + width / 2, y: top + (card * cardRatio) / 2, perLine: 3, gap }
      }
    },

    getQueue(context) {
      const tavern = getOpenTavern(context)
      if (tavern === undefined || isWholeArmy(context)) return
      const { area, sign } = places.getTavern(tavern, context)
      const height = 10.4
      const x = sign.x + sign.width + 2
      return { x, y: sign.y + (sign.height - height) / 2, width: area.x + area.width - x, height }
    },

    queueCoin: { size: 5.8, top: 0.8 },

    getArmy: (context) => ({ x: armyX, y: getArmyTop(context), bottom: yMax, columnGap, header: 4, ...getArmyColumns(context), cardWidth: getArmyColumns(context).columnWidth - 2.2 }),

    hasCoins: () => true,

    getPouchCoin: (index, context) => (getBids(context) ? getPouchPlace(index, context) : isOnlyPouch(getShownPlayer(context), context) ? getOnlyPouchCoin(index, context) : getCoinCell(4 + index, context)),

    getHandCoin(index, count, player, context) {
      const bid = getBids(context)
      if (bid) return getTrayCoin(index, count, bid)
      const pouch = getFullPouchCells(player, context)
      if (isOnlyPouch(player, context)) return getOnlyPouchCoin([0, 1].filter((cell) => !pouch.includes(cell))[index] ?? 1, context)
      const cells = [0, 1, 2, 3, 4, 5].filter((cell) => !pouch.includes(cell - 4))
      const position = getCoinCell(cells[index] ?? 5, context)
      // Three coins or less: the odd one is alone on its line
      return index === count - 1 && index % 2 === 0 && index < 4 && !pouch.length ? { ...position, x: coinsX } : position
    },

    getTray(context) {
      const bid = getBids(context)
      if (!bid) return
      const width = 5 * (bid.coin + 2.6) + 4
      return { x: trayCenter - width / 2, y: bid.tray.y, width, height: bid.tray.height }
    },

    getPouchLabel: (context) => ({
      x: coinsX - 6,
      y: getArmyTop(context) + (getBids(context) || isOnlyPouch(getShownPlayer(context), context) ? 0 : 2 * handCoinSize + 1.2),
      width: 12,
      height: pouchLabelHeight
    }),

    getHand: (context) => places.getTray(context) ?? { x: coinsX - handCoinSize - 0.3, y: getArmyTop(context) - 0.1, width: 2 * handCoinSize + 0.6, height: 2 * handCoinSize + 0.8 },

    getArmyTitle: (context) => (isWholeArmy(context) ? { x: margin, y: 8.8, width: mainWidth, height: 5.6 } : undefined),

    getPanel(player, context) {
      const { height, gap } = getPanelLine(context.rules.players.length)
      return { x: panels.x, y: panels.y + getSeat(player, context) * (height + gap), width: panels.width, height }
    },

    gem: { x: 6, y: -4, scale: 0.46 },

    getViewButton(view, { rules }) {
      const { height, gap } = getPanelLine(rules.players.length)
      const top = panels.y + rules.players.length * (height + gap) + 1
      // With five players, the buttons come closer to stay above the deck
      const step = Math.min(6, (piles.deck.y - (piles.cardWidth * cardRatio) / 2 - 0.6 - top) / viewButtons.length)
      return { x: panels.x, y: top + viewButtons.indexOf(view) * step, width: panels.width, height: step - 0.9 }
    },

    piles,

    getDiscardArea(context) {
      // All the height below the players, easy to reach with a card of the army
      if (isLosingCard(context)) {
        const players = context.rules.players.length
        const line = getPanelLine(players)
        const y = panels.y + players * (line.height + line.gap)
        return { x: panels.x, y, width: panels.width, height: yMax - y - 1 }
      }
      return {
        x: piles.discard.x - piles.cardWidth / 2,
        y: piles.discard.y - (piles.cardWidth * cardRatio) / 2,
        width: piles.cardWidth,
        height: piles.cardWidth * cardRatio
      }
    },

    panels: {
      getTreasure(context) {
        // On top of the taverns, that stay in sight around it: their signs, the coins, and the buttons that take a card are not covered
        const open = getOpenTavern(context)
        const { area } = places.getTavern(open ?? 1, context)
        const width = 102
        const height = open === undefined ? Math.min(24.4, area.height + 2.5) : 24.4
        const y = open === undefined ? area.y + Math.max(0, area.height - height) / 2 : area.y - 0.6
        return { x: Math.min(trayCenter, margin + mainWidth - width / 2) - width / 2, y, width, height }
      },

      getUnderTaverns(context) {
        const { tray, army } = getClosed(context)
        const width = 106
        return { x: trayCenter - width / 2, y: tray.y - 0.4, width, height: army - tray.y - 0.4 }
      },

      getOverTaverns: (context) => ({ x: margin, y: 8.4, width: mainWidth, height: getArmyTop(context) - getRoomAboveArmy(context, plate.landscape) - 9.6 })
    }
  }
  return places
}
