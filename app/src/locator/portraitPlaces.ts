import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ButtonId, Modal } from './Modal'
import { ArmyLayout, campSignRatio, CampLayout, cardRatio, getSignOnly, Places, Rect, Round, signRatio, TavernLayout } from './places'
import {
  getFullPouchCells,
  getMe,
  getOpenTavern,
  isLosingCard,
  getSeat,
  getSeats,
  getShownPlayer,
  getQueue,
  hasCamp,
  hasExpansion,
  getRoomAboveArmy,
  isArmyAsked,
  plate,
  hasArmySigns,
  isCampOpen,
  isOverTavernsAsked,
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
const panels = { y: 7.9, height: 10.2, gap: 0.6 }
const buttons = { y: 18.9, width: 14.6, height: 4.7, gap: 0.7 }
const mainTop = 24.5
/** From this height, there is room for a second line of coins */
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
  if (isWholeArmy(context) || isOverTavernsAsked(context)) return Mode.Army
  if (isArmyAsked(context)) return isOpen && !isChoosingCoin(context) ? Mode.Choice : Mode.Army
  if (isChoosingCoin(context)) return Mode.Coins
  if (isOpen) return Mode.Choice
  return isBidding(context) && context.rules.game.rule ? Mode.Bids : Mode.Army
}

const viewButtons: ButtonId[] = [Modal.Heroes, View.Treasure, Modal.Distinctions, Modal.Expansions]
/** With an expansion, a fourth button takes its place in the same line */
const narrowButtons = [8.6, 9.6, 13.1, 11.8]
const buttonsWidth = 3 * (buttons.width + buttons.gap)

export const getPortraitPlaces = (height: number): Places => {
  const yMax = yMin + height
  const isTall = height >= tallHeight
  const foldedTop = yMax - foldedHeight

  // While bidding: three lanes, then the coins, then the folded army
  const handCoin = isTall ? 10.2 : 7.6
  const pouchCoin = isTall ? 8.8 : 6.6
  const handHeight = isTall ? handCoin + 0.8 + pouchCoin : 9.6
  const handTop = foldedTop - handHeight - 0.9
  /** The camp is one more lane, above the taverns */
  const getLaneHeight = (context: TableContext) => (handTop - 0.8 - mainTop) / (hasCamp(context) ? 4 : 3)

  // While choosing: the taverns that wait, the queue, the table
  const waitingHeight = 9
  const queueSign = 9.4
  const queueHeight = queueSign * signRatio + 0.9
  /** Around the cards of the open tavern, and of the camp under it: the edges, the buttons that take them, the title of the camp */
  const boardMargin = 6.2
  const campHeader = isTall ? 7.7 : 5.6
  const campMargin = campHeader + 6.4
  // Nothing is ever missing: on a short screen, the cards are smaller, and the top of the army stays in sight
  const armyTop = isTall ? 9 : 7.5
  const campScale = Math.min(1, (yMax - armyTop - mainTop - waitingHeight - queueHeight - boardMargin - campMargin - 1.8) / cardRatio / (14 + 9.7))
  /** Without a camp, some lines of grades and a card */
  const armyRoom = 20
  const largestCard = Math.min(17, (yMax - armyRoom - mainTop - waitingHeight - queueHeight - boardMargin - 1) / cardRatio)
  const getChoiceCard = (context: TableContext, seats = getSeats(context)) => Math.min(hasCamp(context) ? 14 * campScale : largestCard, (width - 2 - (seats - 1) * 1.1) / seats)
  const getBoardHeight = (context: TableContext) => getChoiceCard(context) * cardRatio + boardMargin

  /** While the first player can go there, the camp is under the tavern */
  const campCard = 9.7 * campScale
  const getCampTop = (context: TableContext) => boardTop + getBoardHeight(context) + 1
  const campHeight = campCard * cardRatio + campMargin
  const campSign = (campHeader + 0.1) / campSignRatio

  /** On a tall screen the camp stays there once it is closed, until the last tavern: nothing moves. Below this, the army needs its room */
  const isCampFixed = yMax - (mainTop + waitingHeight + queueHeight + 14 * cardRatio + boardMargin + 1 + campHeight + 0.8) >= 17
  const isCampUnfolded = (context: TableContext) => {
    if (isCampOpen(context)) return true
    if (!hasCamp(context)) return false
    // The first player has just chosen: the camp folds with the next turn, not under the card that is still landing
    const { rule } = context.rules.game
    return isCampFixed || (rule?.id === RuleId.ElvalandTurn && rule.player === getQueue(context)[0])
  }
  const queueTop = mainTop + waitingHeight
  const boardTop = queueTop + queueHeight

  /** With Uline, your coins come between the cards and your army */
  const lateCoin = 9
  const getChoiceBottom = (context: TableContext) => getCampTop(context) + (isCampUnfolded(context) ? campHeight + 0.8 : 0)

  // While exchanging a coin: the three signs, then the pouch or the hand
  const coinSign = 15.6
  const coinsRow = mainTop + coinSign * signRatio + 9

  const armyCoinsY = mainTop + 6 + 4.2

  // The three signs, with the bids, below the coins of the pouch
  const armySign = 14
  const armySignsY = armyCoinsY + 5.6

  const getLane = (tavern: Tavern, context: TableContext): TavernLayout => {
    const seats = getSeats(context)
    const lane = getLaneHeight(context)
    const y = mainTop + (tavern - (hasCamp(context) ? 0 : 1)) * lane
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
    const cardWidth = getChoiceCard(context)
    return {
      area: { x: edge, y: boardTop, width, height: getBoardHeight(context) },
      sign: { x: edge, y: queueTop, width: queueSign, height: queueSign * signRatio },
      cardWidth,
      cards: { x: portraitWidth / 2, y: boardTop + 1 + (cardWidth * cardRatio) / 2, perLine: seats, gap: { x: Math.max(cardWidth + 1.1, 7.2), y: 0 } },
      isOpen: true,
      isBehind: false
    }
  }

  const getCamp = (context: TableContext): CampLayout | undefined => {
    const mode = getMode(context)
    if (!hasCamp(context) || (mode !== Mode.Bids && mode !== Mode.Choice)) return
    const count = 5
    if (mode === Mode.Bids) {
      const lane = getLaneHeight(context)
      const signWidth = Math.min(10, (lane - 2) / campSignRatio)
      const cardsX = edge + 0.8 + signWidth + 1.2
      const cardsWidth = edge + width - 0.8 - cardsX
      const gap = 0.8
      const cardWidth = Math.min((cardsWidth - (count - 1) * gap) / count, (lane - 2.4) / cardRatio)
      const height = signWidth * campSignRatio
      return {
        area: { x: edge, y: mainTop, width, height: lane - 0.8 },
        sign: { x: edge + 0.8, y: mainTop + (lane - 0.8 - height) / 2, width: signWidth, height },
        cardWidth,
        cards: { x: cardsX + cardsWidth / 2, y: mainTop + (lane - 0.8) / 2, perLine: count, gap: { x: cardWidth + gap, y: 0 } }
      }
    }
    if (isCampUnfolded(context)) {
      const y = getCampTop(context)
      return {
        area: { x: edge, y: y + campHeader, width, height: campHeight - campHeader },
        sign: { x: edge, y, width: campSign, height: campSign * campSignRatio },
        title: isCampOpen(context) ? { x: edge + campSign + 1.4, y: y + (campHeader - 4.5) / 2, width: 30, height: 4.6 } : undefined,
        cardWidth: campCard,
        cards: { x: portraitWidth / 2, y: y + campHeader + 1.1 + (campCard * cardRatio) / 2, perLine: count, gap: { x: Math.max(campCard + 0.9, 6.9), y: 0 } }
      }
    }
    // Closed, it waits beside the taverns, like them: its sign and its cards
    const x = edge + 2 * (17.6 + 0.8)
    const signWidth = 6.2
    const gap = 0.3
    const cardWidth = (17.6 - signWidth - 1.6 - (count - 1) * gap) / count
    const area = { x: x + signWidth + 0.4, y: mainTop + 1.9, width: 17.6 - signWidth - 0.4, height: 4.2 }
    return {
      area,
      sign: { x, y: mainTop + 4 - (signWidth * campSignRatio) / 2, width: signWidth, height: signWidth * campSignRatio },
      cardWidth,
      cards: { x: area.x + area.width / 2, y: mainTop + 4, perLine: count, gap: { x: cardWidth + gap, y: 0 } }
    }
  }

  /** The two other taverns, side by side, in the order of the taverns */
  const getWaiting = (tavern: Tavern, open: Tavern, context: TableContext): TavernLayout => {
    const seats = getSeats(context)
    // The folded camp comes third: until then, the two taverns share the whole line
    const half = hasCamp(context) && !isCampUnfolded(context) ? 17.6 : (width - 0.8) / 2
    const x = edge + (tavern - (tavern > open ? 2 : 1)) * (half + 0.8)
    const signWidth = 6.6
    const cardWidth = Math.min(5.2, (half - signWidth - 0.6 - (seats - 1) * 0.3) / seats)
    return {
      area: { x, y: mainTop, width: half, height: waitingHeight },
      sign: { x, y: mainTop + 0.3, width: signWidth, height: signWidth * signRatio },
      cardWidth,
      cards: { x: x + signWidth + 0.6 + (half - signWidth - 0.6) / 2, y: mainTop + 4, perLine: seats, gap: { x: cardWidth + 0.3, y: 0 } },
      isOpen: false,
      isBehind: true
    }
  }

  const getCoinSign = (tavern: Tavern): TavernLayout => {
    return getSignOnly({ x: edge + 1 + ((tavern - 1) * (width - 2 - coinSign)) / 2, y: mainTop + 0.8, width: coinSign, height: coinSign * signRatio })
  }

  /** The coins of the hand, centered where the pouch leaves room */
  const getLine = (index: number, count: number, x: number, y: number, size: number, gap = 0.5): Round => ({ x: x + (index - (count - 1) / 2) * (size + gap), y, size })

  /** The two coins of the pouch, in the middle of the screen like the hand: its name is on their left, the button on their right */
  const getPouchLine = (index: number, y: number, size: number) => getLine(index, 2, portraitWidth / 2, y, size, 1.8)

  const getPouchCoin = (index: number, context: TableContext): Round => {
    switch (getMode(context)) {
      case Mode.Coins:
        return getPouchLine(index, coinsRow, 12.6)
      case Mode.Army:
        return isOnlyPouch(getShownPlayer(context), context) ? getLine(index, 2, portraitWidth / 2, armyCoinsY, 9) : { x: edge + 5 + (3 + index) * 9.2 + 2, y: armyCoinsY, size: 8.4 }
      default:
        if (isOnlyPouch(getMe(context), context)) {
          return getPouchLine(index, handTop + handHeight / 2, isTall ? 13 : 9.4)
        }
        if (isTall) return getPouchLine(index, handTop + handHeight - pouchCoin / 2, pouchCoin)
        return { x: 45 + index * (pouchCoin + 0.4), y: handTop + handHeight - pouchCoin / 2, size: pouchCoin }
    }
  }

  /** In the middle of what is left between the edge of the screen and the first coin */
  const getLabelBeside = ({ x, y, size }: Round): Rect => ({ x: (edge + x - size / 2 - 12) / 2, y: y - 1.8, width: 12, height: 3.6 })

  const getArmy = (context: TableContext): ArmyLayout => {
    const mode = getMode(context)
    const room = getRoomAboveArmy(context, plate.portrait)
    const army: ArmyLayout = { x: edge, y: foldedTop, bottom: yMax, columnWidth, columnGap, neutralGap, header, cardWidth: columnWidth - 1.1 }
    if (isOverTavernsAsked(context)) return { ...army, y: mainTop + (isTall ? 50 : 47) }
    switch (mode) {
      case Mode.Bids:
        return { ...army, isFolded: true }
      case Mode.Choice:
        return { ...army, y: room + getChoiceBottom(context) + (isLateBidding(context) ? lateCoin + 1.6 : 0) }
      case Mode.Coins:
        return { ...army, y: room + coinsRow + 8.4 }
      case Mode.Army:
        return { ...army, y: room + (hasArmySigns(context) ? armySignsY + armySign * signRatio + 1.4 : armyCoinsY + 5.4) }
    }
  }

  return {
    isPortrait: true,
    table: { xMin: 0, xMax: portraitWidth, yMin, yMax },

    getTavern(tavern, context) {
      const mode = getMode(context)
      if (mode === Mode.Coins) return getCoinSign(tavern)
      if (mode === Mode.Army && hasArmySigns(context)) return getSignOnly({ x: portraitWidth / 2 + (tavern - 2) * 18.4 - armySign / 2, y: armySignsY, width: armySign, height: armySign * signRatio })
      const open = mode === Mode.Choice ? getOpenTavern(context) : undefined
      if (open === tavern) return getOpen(context)
      if (open !== undefined) return getWaiting(tavern, open, context)
      return { ...getLane(tavern, context), isHidden: mode !== Mode.Bids }
    },

    getCamp,

    getQueue: (context) => (getMode(context) === Mode.Choice ? { x: edge + queueSign + 1, y: queueTop + 0.3, width: width - queueSign - 1, height: 9.6 } : undefined),

    queueCoin: { size: 5.6, top: 0.7 },

    getArmy,

    hasCoins: (context) => !isOverTavernsAsked(context) && (isLateBidding(context) || getMode(context) !== Mode.Choice),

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
          return getFullPouchCells(getMe(context), context).length ? getLabelBeside(getPouchCoin(0, context)) : undefined
        case Mode.Bids:
          if (isTall || isOnlyPouch(getMe(context), context)) return getLabelBeside(getPouchCoin(0, context))
          return { x: 41.8, y: handTop, width: 13.4, height: 2.6 }
        default:
          return undefined
      }
    },

    getHand(context) {
      if (getMode(context) === Mode.Choice) return { x: edge, y: getChoiceBottom(context), width, height: lateCoin + 0.8 }
      return isTall ? { x: edge, y: handTop - 0.2, width, height: handCoin + 0.4 } : { x: edge, y: handTop, width: 40.6, height: handHeight }
    },

    getArmyTitle: (context) => (getMode(context) === Mode.Army && !isOverTavernsAsked(context) ? { x: edge, y: mainTop, width, height: 5.2 } : undefined),

    getPanel(player, context) {
      const count = context.rules.players.length
      const panelWidth = (width - (count - 1) * panels.gap) / count
      return { x: edge + getSeat(player, context) * (panelWidth + panels.gap), y: panels.y, width: panelWidth, height: panels.height }
    },

    gem: { x: 4.8, y: -3.3, scale: 0.4 },

    getViewButton(view, context) {
      const index = viewButtons.indexOf(view)
      const widths = hasExpansion(context) ? narrowButtons : viewButtons.map(() => buttons.width)
      const left = widths.slice(0, index).reduce((sum, width) => sum + width + buttons.gap, edge)
      return { x: left, y: buttons.y, width: widths[index], height: buttons.height }
    },

    piles: { deck: { x: edge + buttonsWidth + 2.5, y: buttons.y + 2.35 }, discard: { x: edge + buttonsWidth + 6.8, y: buttons.y + 2.35 }, cardWidth: 3.5 },

    /** A royal offering is dropped on your army, a card of your army on the table */
    getDiscardArea(context) {
      // All the room under the cards to choose from
      if (isLosingCard(context)) {
        const { y, height } = this.panels.getOverTaverns(context)
        const top = y + height + 0.8
        return { x: edge, y: top, width, height: yMax - top - 0.8 }
      }
      const armyTop = getChoiceBottom(context)
      if (context.rules.game.rule?.id === RuleId.ElvalandTurn) return { x: edge, y: armyTop, width, height: yMax - armyTop }
      return getMode(context) === Mode.Choice
        ? { x: edge, y: boardTop, width, height: getBoardHeight(context) }
        : { x: edge, y: panels.y, width, height: mainTop - panels.y }
    },

    panels: {
      getTreasure(context) {
        // While you bid, over the cards of the first tavern: its sign, the others and your coins stay in reach
        if (getMode(context) === Mode.Bids) {
          const { sign } = getLane(1, context)
          const x = sign.x + sign.width + 0.8
          return { x, y: getLane(1, context).area.y - 0.2, width: edge + width - x, height: 24 }
        }
        const panelHeight = 32.4
        return { x: 0, y: yMax - panelHeight, width: portraitWidth, height: panelHeight }
      },

      getUnderTaverns: () => ({ x: edge, y: handTop - 0.4, width, height: foldedTop - handTop - 0.2 }),

      getOverTaverns: (context) => ({ x: edge, y: mainTop, width, height: Math.min(47, getArmy(context).y - getRoomAboveArmy(context, plate.portrait) - mainTop - 1) })
    }
  }
}
