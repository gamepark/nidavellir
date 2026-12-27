import { cardRatio, center, getSignOnly, Places, Round, signRatio } from './places'
import { getFullPouchCells, getOpenTavern, getSeat, getSeats, getShownPlayer, isBiddingFromArmy, isOnlyPouch, isPlacingBids, isWholeArmy, TableContext, View } from './tableState'

/** The table is the whole screen in 16/9: 1em is 1% of its height, and the header takes the first 7em */
const table = { xMin: 0, xMax: 177.8, yMin: 7, yMax: 100 }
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
const getBids = (context: TableContext) => (isPlacingBids(context) && !isWholeArmy(context) ? bids[getSeats(context) as keyof typeof bids] : undefined)

const getUsualArmyTop = ({ rules }: TableContext) => (rules.players.length === 5 ? 66.4 : 61.6)
/** Above the whole army, when you bid from there */
const armySign = { y: 15.6, width: 12.4, gap: 14 }
const getArmyTop = (context: TableContext) =>
  (isWholeArmy(context) ? (isBiddingFromArmy(context) ? armySign.y + armySign.width * signRatio + 1.6 : 15.6) : (getBids(context)?.army ?? getUsualArmyTop(context)))

const armyX = 21.1
const columnGap = 0.7
const neutralGap = 5
const columnWidth = (margin + mainWidth - armyX - 4 * columnGap - neutralGap) / 6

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

const trayCenter = margin + mainWidth / 2

/** On the tray, between the taverns and the army */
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

const panels = { x: 152.9, y: 9.3, width: 23.1, height: 7.8, gap: 1.3 }
const viewButtons = [View.Heroes, View.Treasure, View.Distinctions]

/** The deck and the discard, in the bottom right corner */
const piles = { deck: { x: 159, y: 91.6 }, discard: { x: 170, y: 91.6 }, cardWidth: 8.6 }

export const landscapePlaces: Places = {
  isPortrait: false,
  table,

  getTavern(tavern, context) {
    if (isWholeArmy(context) && isBiddingFromArmy(context)) {
      const { y, width, gap } = armySign
      const middle = armyX + (5 * columnWidth + 4 * columnGap) / 2
      return getSignOnly({ x: middle + (tavern - 2) * (width + gap) - width / 2, y, width, height: width * signRatio })
    }
    const seats = getSeats(context)
    const open = getOpenTavern(context)
    const isOpen = open === tavern
    const isBehind = open !== undefined && !isOpen
    // The same taverns until one opens, whoever is shown and whether they still have to bid
    const closed = open === undefined ? bids[seats as keyof typeof bids] : undefined
    const smallWidth = 29.5
    const widths = [1, 2, 3].map((t) => (open === undefined ? (mainWidth - 2 * tavernGap) / 3 : t === open ? mainWidth - 2 * (smallWidth + tavernGap) : smallWidth))
    const x = margin + widths.slice(0, tavern - 1).reduce((sum, width) => sum + width + tavernGap, 0)
    const width = widths[tavern - 1]
    const signWidth = closed ? closed.sign : isOpen ? 12.4 : 10.2
    const sign = { x: isOpen ? x : x + (width - signWidth) / 2, y: signY, width: signWidth, height: signWidth * signRatio }
    const cardWidth = closed ? closed.card : isOpen ? (seats === 5 ? 15.3 : 19.2) : seats === 4 ? 10.8 : 8.6
    const perLine = isOpen ? seats : isBehind ? 2 : seats === 5 ? 3 : seats
    const gap = { x: cardWidth + (isOpen ? 1.6 : 1), y: cardWidth * cardRatio + (isBehind ? 1 : 0.8) }
    const top = sign.y + sign.height + (closed ? closed.top : 2.6)
    const lines = Math.ceil(seats / perLine)
    const cardHeight = cardWidth * cardRatio
    return {
      area: { x, y: top - 1, width, height: gap.y * (lines - 1) + cardHeight + 2 + (isOpen ? 5 : 0) },
      sign,
      cardWidth,
      cards: { x: x + width / 2, y: top + cardHeight / 2, perLine, gap },
      isOpen,
      isBehind,
      isHidden: isWholeArmy(context)
    }
  },

  getQueue(context) {
    const tavern = getOpenTavern(context)
    if (tavern === undefined || isWholeArmy(context)) return
    const { area, sign } = landscapePlaces.getTavern(tavern, context)
    const height = 10.4
    const x = sign.x + sign.width + 2
    return { x, y: sign.y + (sign.height - height) / 2, width: area.x + area.width - x, height }
  },

  queueCoin: { size: 5.8, top: 0.8 },

  getArmy: (context) => ({ x: armyX, y: getArmyTop(context), bottom: table.yMax, columnWidth, columnGap, neutralGap, header: 4, cardWidth: columnWidth - 2.2 }),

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

  getHand: (context) => landscapePlaces.getTray(context) ?? { x: coinsX - handCoinSize - 0.3, y: getArmyTop(context) - 0.1, width: 2 * handCoinSize + 0.6, height: 2 * handCoinSize + 0.8 },

  getArmyTitle: (context) => (isWholeArmy(context) ? { x: margin, y: 8.8, width: mainWidth, height: 5.6 } : undefined),

  getPanel: (player, context) => ({ x: panels.x, y: panels.y + getSeat(player, context) * (panels.height + panels.gap), width: panels.width, height: panels.height }),

  gem: { x: 7, y: -2.2, scale: 0.52 },

  getViewButton: (view, { rules }) => ({
    x: panels.x,
    y: panels.y + rules.players.length * (panels.height + panels.gap) + 1.3 + viewButtons.indexOf(view) * 6,
    width: panels.width,
    height: 5.1
  }),

  piles,

  getDiscardArea: () => ({
    x: piles.discard.x - piles.cardWidth / 2,
    y: piles.discard.y - (piles.cardWidth * cardRatio) / 2,
    width: piles.cardWidth,
    height: piles.cardWidth * cardRatio
  }),

  stage: {
    heroes: {
      slab: { x: 7.8, y: 8.4, width: 162.2, height: 89 },
      grid: { x: 19, y: 29.4, size: 16.2, perLine: 7, gap: { x: 17.1, y: 25.4 } },
      detail: { x: 134.7, y: 17.4, width: 32.2, height: 77.4 },
      card: { x: 150.8, y: 41.3, size: 32.2 }
    },
    getTreasure(choices, context) {
      if (!choices) {
        // On top of the taverns, that stay in sight around it: their signs, the coins, and the buttons that take a card are not covered
        const open = getOpenTavern(context)
        const { area } = landscapePlaces.getTavern(open ?? 1, context)
        const width = 102
        const height = open === undefined ? Math.min(24.4, area.height + 2.5) : 24.4
        const line = (height - 8) / 2
        const y = open === undefined ? area.y + Math.max(0, area.height - height) / 2 : area.y - 0.6
        const slab = { x: trayCenter - width / 2, y, width, height }
        return {
          slab,
          choices: { ...slab, perLine: 1 },
          title: slab.y,
          grid: { x: slab.x + 6.5, y: slab.y + 7.3 + line / 2, size: line - 0.8, perLine: 11, gap: { x: 8.9, y: line } },
          isBeside: true
        }
      }
      const lines = Math.ceil(choices / 4)
      const title = 13 + lines * 14.7
      const height = title + 28.6
      const y = Math.max(8.4, 45 - height / 2)
      return {
        slab: { x: 36.7, y, width: 104.4, height },
        choices: { x: 40, y: y + 13, width: 97.8, height: 12.9, perLine: 4 },
        title: y + title,
        grid: { x: 44.4, y: y + title + 13, size: 7.6, perLine: 11, gap: { x: 8.9, y: 8.4 } }
      }
    },
    distinctions: {
      crown: { x: 30.5, y: 7, width: 116.7, height: 88.9 },
      getPlaque: (index) => ({ x: 5.5 + index * 33.8, y: 42.2, width: 31.6, height: 52.2 }),
      getCard: (index) => ({ x: 21.3 + index * 33.8, y: 55.6, size: 15.3 })
    }
  },

  drawnCardWidth: 24,

  getDrawnCards: (context) => center({ x: margin, y: 9, width: mainWidth, height: getUsualArmyTop(context) - 11 })
}
