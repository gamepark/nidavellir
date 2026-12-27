import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ArmyLayout, cardRatio, getSignOnly, Grid, heroPlaces, Places, Round, signRatio, TavernLayout } from './places'
import {
  getFullPouchCells,
  getMe,
  getOpenTavern,
  getSeat,
  getSeats,
  getShownPlayer,
  isArmyAsked,
  isBiddingFromArmy,
  isWholeArmy,
  isBidding,
  isChoosingCoin,
  isLateBidding,
  isOnlyPouch,
  TableContext,
  View
} from './tableState'

/** The width of the table, in em. Its height follows the screen */
export const portraitWidth = 56
export const portraitHeights = { min: 84, max: 122 }

const yMin = 7
const edge = 0.8
const width = portraitWidth - 2 * edge
const panels = { y: 7.9, height: 8.4, gap: 0.6 }
const buttons = { y: 17.1, width: 14.6, height: 4.7, gap: 0.7 }
const mainTop = 22.8
/** From this height, there is room for a second line of coins, and for the taverns that wait */
const tallHeight = 101

const columnGap = 0.7
const neutralGap = 2.4
const columnWidth = (width - 4 * columnGap - neutralGap) / 6
const header = 4
const foldedHeight = 6

/** One screen, one decision: only what is needed now is on the table */
enum Mode {
  Bids,
  /** A tavern is open: its cards, then the army they will join */
  Choice,
  /** Your coins, to exchange one */
  Coins,
  Army
}

const getMode = (context: TableContext): Mode => {
  const isOpen = getOpenTavern(context) !== undefined
  if (isWholeArmy(context)) return Mode.Army
  if (isArmyAsked(context)) return isOpen && !isChoosingCoin(context) ? Mode.Choice : Mode.Army
  if (isChoosingCoin(context)) return Mode.Coins
  if (isOpen) return Mode.Choice
  return isBidding(context) && context.rules.game.rule ? Mode.Bids : Mode.Army
}

const viewButtons = [View.Heroes, View.Treasure, View.Distinctions]
const buttonsWidth = 3 * (buttons.width + buttons.gap)

const heroDetailHeight = 26

/** The heroes, as large as the height allows */
const getHeroGrid = (top: number, bottom: number): Grid => {
  const gap = 0.8
  const grids = [5, 6, 7].map((perLine) => {
    const lines = Math.ceil(heroPlaces / perLine)
    const size = Math.min((portraitWidth - 2.6 - (perLine - 1) * gap) / perLine, ((bottom - top) / lines - gap) / cardRatio)
    return { x: portraitWidth / 2 - ((perLine - 1) / 2) * (size + gap), y: top + (size * cardRatio) / 2, size, perLine, gap: { x: size + gap, y: size * cardRatio + gap } }
  })
  return grids.reduce((best, grid) => (grid.size > best.size ? grid : best))
}

export const getPortraitPlaces = (height: number): Places => {
  const yMax = yMin + height
  const isTall = height >= tallHeight
  const foldedTop = yMax - foldedHeight

  // While bidding: three lanes, then the coins, then the folded army
  const handCoin = isTall ? 10.2 : 7.6
  const pouchCoin = isTall ? 8.8 : 6.6
  const handHeight = isTall ? handCoin + 0.8 + pouchCoin : 9.6
  const handTop = foldedTop - handHeight - 0.9
  const lane = (handTop - 0.8 - mainTop) / 3

  // While choosing: the taverns that wait, the queue, the table
  const waitingHeight = isTall ? 9 : 0
  const queueTop = mainTop + waitingHeight
  const queueSign = 9.4
  const boardTop = queueTop + queueSign * signRatio + 0.9
  const getChoiceCard = (seats: number) => Math.min(17, (width - 2 - (seats - 1) * 1.1) / seats)
  const getBoardHeight = (seats: number) => getChoiceCard(seats) * cardRatio + 6.2

  /** With Uline, your coins come between the cards and your army */
  const lateCoin = 9
  const getChoiceBottom = (context: TableContext) => boardTop + getBoardHeight(getSeats(context)) + 1

  // While exchanging a coin: the three signs, then the pouch or the hand
  const coinSign = 15.6
  const coinsRow = mainTop + coinSign * signRatio + 9

  const armyCoinsY = mainTop + 6 + 4.2

  // Bidding from your army: the three signs below the coins
  const armySign = 14
  const armySignsY = armyCoinsY + 5.6

  const getLane = (tavern: Tavern, context: TableContext): TavernLayout => {
    const seats = getSeats(context)
    const y = mainTop + (tavern - 1) * lane
    const signWidth = Math.min(11, (lane - 2) / signRatio)
    const cardsX = edge + 0.8 + signWidth + 1.2
    const cardsWidth = edge + width - 0.8 - cardsX
    const gap = 0.8
    const cardWidth = Math.min((cardsWidth - (seats - 1) * gap) / seats, (lane - 2.4) / cardRatio)
    return {
      area: { x: edge, y, width, height: lane - 0.8 },
      sign: { x: edge + 0.8, y: y + (lane - 0.8 - signWidth * signRatio) / 2, width: signWidth, height: signWidth * signRatio },
      cardWidth,
      cards: { x: cardsX + cardsWidth / 2, y: y + (lane - 0.8) / 2, perLine: seats, gap: { x: cardWidth + gap, y: 0 } },
      isOpen: false,
      isBehind: false
    }
  }

  const getOpen = (context: TableContext): TavernLayout => {
    const seats = getSeats(context)
    const cardWidth = getChoiceCard(seats)
    return {
      area: { x: edge, y: boardTop, width, height: getBoardHeight(seats) },
      sign: { x: edge, y: queueTop, width: queueSign, height: queueSign * signRatio },
      cardWidth,
      cards: { x: portraitWidth / 2, y: boardTop + 1 + (cardWidth * cardRatio) / 2, perLine: seats, gap: { x: cardWidth + 1.1, y: 0 } },
      isOpen: true,
      isBehind: false
    }
  }

  /** The two other taverns, side by side, in the order of the taverns */
  const getWaiting = (tavern: Tavern, open: Tavern, context: TableContext): TavernLayout => {
    const seats = getSeats(context)
    const half = (width - 0.8) / 2
    const x = edge + (tavern - (tavern > open ? 2 : 1)) * (half + 0.8)
    const signWidth = 6.6
    const cardWidth = Math.min(5.2, (half - signWidth - 0.6 - (seats - 1) * 0.3) / seats)
    return {
      area: { x, y: mainTop, width: half, height: waitingHeight },
      sign: { x, y: mainTop + 0.3, width: signWidth, height: signWidth * signRatio },
      cardWidth,
      cards: { x: x + signWidth + 0.6 + (half - signWidth - 0.6) / 2, y: mainTop + 4, perLine: seats, gap: { x: cardWidth + 0.3, y: 0 } },
      isOpen: false,
      isBehind: true,
      isHidden: !isTall
    }
  }

  const getCoinSign = (tavern: Tavern): TavernLayout => {
    return getSignOnly({ x: edge + 1 + ((tavern - 1) * (width - 2 - coinSign)) / 2, y: mainTop + 0.8, width: coinSign, height: coinSign * signRatio })
  }

  /** The coins of the hand, centered where the pouch leaves room */
  const getLine = (index: number, count: number, x: number, y: number, size: number): Round => ({ x: x + (index - (count - 1) / 2) * (size + 0.5), y, size })

  const getPouchCoin = (index: number, context: TableContext): Round => {
    switch (getMode(context)) {
      case Mode.Coins:
        return { x: 27.6 + index * 14.4, y: coinsRow, size: 12.6 }
      case Mode.Army:
        return isOnlyPouch(getShownPlayer(context), context) ? getLine(index, 2, portraitWidth / 2, armyCoinsY, 9) : { x: edge + 5 + (3 + index) * 9.2 + 2, y: armyCoinsY, size: 8.4 }
      default:
        if (isOnlyPouch(getMe(context), context)) {
          const size = isTall ? 13 : 9.4
          return { x: 27.6 + index * (size + 1.8), y: handTop + handHeight / 2, size }
        }
        if (isTall) return { x: 27.6 + index * (pouchCoin + 1.6), y: handTop + handHeight - pouchCoin / 2, size: pouchCoin }
        return { x: 45 + index * (pouchCoin + 0.4), y: handTop + handHeight - pouchCoin / 2, size: pouchCoin }
    }
  }

  // The distinctions are one above the other, below the crown
  const plaque = Math.min(16.1, (height - 15) / 5)
  const plaquesTop = yMax - 5 * plaque
  const crown = Math.min(80, (plaquesTop - yMin) * 2.5)

  return {
    isPortrait: true,
    table: { xMin: 0, xMax: portraitWidth, yMin, yMax },

    getTavern(tavern, context) {
      const mode = getMode(context)
      if (mode === Mode.Coins) return getCoinSign(tavern)
      if (mode === Mode.Army && isBiddingFromArmy(context)) return getSignOnly({ x: portraitWidth / 2 + (tavern - 2) * 18.4 - armySign / 2, y: armySignsY, width: armySign, height: armySign * signRatio })
      const open = mode === Mode.Choice ? getOpenTavern(context) : undefined
      if (open === tavern) return getOpen(context)
      if (open !== undefined) return getWaiting(tavern, open, context)
      return { ...getLane(tavern, context), isHidden: mode !== Mode.Bids }
    },

    getQueue: (context) => (getMode(context) === Mode.Choice ? { x: edge + queueSign + 1, y: queueTop + 0.3, width: width - queueSign - 1, height: 9.6 } : undefined),

    queueCoin: { size: 5.6, top: 0.7 },

    getArmy(context) {
      const mode = getMode(context)
      const army: ArmyLayout = { x: edge, y: foldedTop, bottom: yMax, columnWidth, columnGap, neutralGap, header, cardWidth: columnWidth - 1.1 }
      switch (mode) {
        case Mode.Bids:
          return { ...army, isFolded: true }
        case Mode.Choice:
          return { ...army, y: getChoiceBottom(context) + (isLateBidding(context) ? lateCoin + 1.6 : 0) }
        case Mode.Coins:
          return { ...army, y: coinsRow + 8.4 }
        case Mode.Army:
          return { ...army, y: isBiddingFromArmy(context) ? armySignsY + armySign * signRatio + 1.4 : armyCoinsY + 5.4 }
      }
    },

    hasCoins: (context) => isLateBidding(context) || getMode(context) !== Mode.Choice,

    getPouchCoin,

    getHandCoin(index, count, player, context) {
      const pouch = getFullPouchCells(player, context)
      const mode = getMode(context)
      if (mode === Mode.Choice) return getLine(index, count, portraitWidth / 2, getChoiceBottom(context) + 0.4 + lateCoin / 2, lateCoin)
      if (isOnlyPouch(player, context)) return getPouchCoin([0, 1].filter((cell) => !pouch.includes(cell))[index] ?? 1, context)
      switch (mode) {
        case Mode.Coins:
          return getLine(index, count, portraitWidth / 2, coinsRow, Math.min(12.6, 52 / count - 0.5))
        case Mode.Army:
          return { x: edge + 5 + index * 9.2 + (index > 2 ? 2 : 0), y: armyCoinsY, size: 8.4 }
        default:
          return isTall
            ? getLine(index, count, portraitWidth / 2, handTop + handCoin / 2, handCoin)
            : getLine(index, count, edge + 2.5 * handCoin + 1, handTop + handHeight - handCoin / 2, handCoin)
      }
    },

    getTray: () => undefined,

    getPouchLabel(context) {
      switch (getMode(context)) {
        case Mode.Coins:
          return getFullPouchCells(getMe(context), context).length ? { x: 5, y: coinsRow - 2, width: 12, height: 4 } : undefined
        case Mode.Bids:
          if (isTall || isOnlyPouch(getMe(context), context)) {
            const { y } = getPouchCoin(0, context)
            return { x: 7, y: y - 1.8, width: 12, height: 3.6 }
          }
          return { x: 41.8, y: handTop, width: 13.4, height: 2.6 }
        default:
          return undefined
      }
    },

    getHand(context) {
      if (getMode(context) === Mode.Choice) return { x: edge, y: getChoiceBottom(context), width, height: lateCoin + 0.8 }
      return isTall ? { x: edge, y: handTop - 0.2, width, height: handCoin + 0.4 } : { x: edge, y: handTop, width: 40.6, height: handHeight }
    },

    getArmyTitle: (context) => (getMode(context) === Mode.Army ? { x: edge, y: mainTop, width, height: 5.2 } : undefined),

    getPanel(player, context) {
      const count = context.rules.players.length
      const panelWidth = (width - (count - 1) * panels.gap) / count
      return { x: edge + getSeat(player, context) * (panelWidth + panels.gap), y: panels.y, width: panelWidth, height: panels.height }
    },

    gem: { x: 4.8, y: -1.4, scale: 0.4 },

    getViewButton: (view) => ({ x: edge + viewButtons.indexOf(view) * (buttons.width + buttons.gap), y: buttons.y, width: buttons.width, height: buttons.height }),

    piles: { deck: { x: edge + buttonsWidth + 2.5, y: buttons.y + 2.35 }, discard: { x: edge + buttonsWidth + 6.8, y: buttons.y + 2.35 }, cardWidth: 3.5 },

    /** A royal offering is dropped on your army, a card of your army on the table */
    getDiscardArea(context) {
      const armyTop = getChoiceBottom(context)
      if (context.rules.game.rule?.id === RuleId.ElvalandTurn) return { x: edge, y: armyTop, width, height: yMax - armyTop }
      return getMode(context) === Mode.Choice
        ? { x: edge, y: boardTop, width, height: getBoardHeight(getSeats(context)) }
        : { x: edge, y: panels.y, width, height: mainTop - panels.y }
    },

    stage: {
      heroes: {
        slab: { x: 0, y: yMin, width: portraitWidth, height },
        grid: getHeroGrid(yMin + 10, yMax - heroDetailHeight - 1),
        detail: { x: 0, y: yMax - heroDetailHeight, width: portraitWidth, height: heroDetailHeight },
        card: { x: 9.3, y: yMax - heroDetailHeight + 12.95, size: 15.2 }
      },
      getTreasure(choices, context) {
        // While you bid, over the cards of the first tavern: its sign, the others and your coins stay in reach
        if (!choices && getMode(context) === Mode.Bids) {
          const { sign } = getLane(1, context)
          const x = sign.x + sign.width + 0.8
          const slab = { x, y: mainTop - 0.2, width: edge + width - x, height: 24 }
          const step = (slab.width - 1.6) / 7
          return {
            slab,
            choices: { ...slab, perLine: 1 },
            title: slab.y,
            grid: { x: x + 0.8 + step / 2, y: slab.y + 9, size: Math.min(step - 0.5, 5.6), perLine: 7, gap: { x: step, y: 5.9 } },
            isBeside: true
          }
        }
        const lines = Math.ceil(choices / 2)
        const title = lines ? 12.4 + lines * 11.8 : 0
        const slabHeight = title + 32.4
        const y = yMax - slabHeight
        return {
          slab: { x: 0, y, width: portraitWidth, height: slabHeight },
          choices: { x: 1.6, y: y + 12.4, width: portraitWidth - 3.2, height: 10.6, perLine: 2 },
          title: y + title,
          grid: { x: 5.5, y: y + title + 11.4, size: 6.7, perLine: 7, gap: { x: 7.5, y: 7.4 } }
        }
      },
      distinctions: {
        crown: { x: (portraitWidth - crown) / 2, y: yMin, width: crown, height: crown },
        getPlaque: (index) => ({ x: 1.2, y: plaquesTop + index * plaque, width: portraitWidth - 2.4, height: plaque - 1.3 }),
        getCard: (index) => ({ x: 7.4, y: plaquesTop + index * plaque + (plaque - 1.3) / 2, size: Math.min(8.6, (plaque - 3.3) / cardRatio) })
      }
    },

    drawnCardWidth: 16.4,

    getDrawnCards: () => ({ x: portraitWidth / 2, y: boardTop + 13 })
  }
}
