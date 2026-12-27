import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace, tokenSpaces } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { TurnOrder } from '@gamepark/nidavellir/rules/helpers/TurnOrder'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { isExchangeCoin } from '@gamepark/nidavellir/utils/coin.utils'
import { MaterialContext } from '@gamepark/react-game'
import { MaterialRules } from '@gamepark/rules-api'
import { orderBy } from 'es-toolkit'

export type TableContext = Pick<MaterialContext, 'rules' | 'player'>

/**
 * What the main area shows, and whose army lies below: a local view, that changes nothing in the game.
 * A view is the id of a player, or one of these.
 */
export enum View {
  Heroes = 101,
  Treasure,
  Distinctions,
  /** Your army, when something else hides it: while you bid on a vertical screen, or while you choose a hero */
  MyArmy,
  /** You have just chosen: nothing opens until your choice is on the table (see Stage) */
  Chosen,
  /** From here, a whole army, in place of the taverns: the id of its player is added */
  WholeArmy = 200,
  /** From here, a hero to read: its index is added */
  Hero = 1000
}

export const isPlayerView = (view?: number): view is PlayerId => view !== undefined && view < View.Heroes

const getView = (rules: MaterialRules) => (rules.game as { view?: number }).view

/** The player in front of the table: the first one for a spectator */
export const getMe = ({ rules, player }: TableContext): PlayerId => player ?? rules.players[0]

/** The army takes all the height, when its columns are too long */
export const isWholeArmy = ({ rules }: TableContext) => {
  const view = getView(rules)
  return view !== undefined && view > View.WholeArmy && view < View.Hero
}

/** The player whose army and coins are displayed at the bottom of the table */
export const getShownPlayer = (context: TableContext): PlayerId => {
  const view = getView(context.rules)
  if (view !== undefined && isWholeArmy(context)) return view - View.WholeArmy
  return isPlayerView(view) ? view : getMe(context)
}

export const isShown = (player: PlayerId | undefined, context: TableContext) => player === getShownPlayer(context)

/** Someone asked to see an army, even their own */
export const isArmyAsked = (context: TableContext) => getView(context.rules) === View.MyArmy || isWholeArmy(context) || getShownPlayer(context) !== getMe(context)

/** The heroes, the treasure and the distinctions take the place of the taverns, only when someone needs them */
export const getOpenView = (context: TableContext): View | undefined => {
  const { rules } = context
  const current = getView(rules)
  if (current === View.MyArmy || current === View.Chosen || isWholeArmy(context)) return undefined
  if (current !== undefined && current >= View.Hero) return View.Heroes
  const view = current === getMe(context) ? undefined : current
  if (view !== undefined) return isPlayerView(view) ? undefined : view
  return getNeededView(context)
}

/** What the game asks to look at now: it opens by itself */
export const getNeededView = (context: TableContext): View | undefined => {
  const { rules } = context
  if (distinctionRules.includes(rules.game.rule?.id)) return View.Distinctions
  if (rules.game.rule?.id === RuleId.RecruitHero && rules.getActivePlayer() === context.player) return View.Heroes
  return countCoinChoices(context) ? View.Treasure : undefined
}

/** The treasure when you only look at it: nothing goes dark, you still play */
export const isTreasureBeside = (context: TableContext) => getOpenView(context) === View.Treasure && !countCoinChoices(context)

/** What is open is in front of the table */
export const isTableCovered = (context: TableContext) => getOpenView(context) !== undefined && !isTreasureBeside(context)

/** The troops are evaluated at the end of the first age: everybody watches */
const distinctionRules: (RuleId | undefined)[] = [
  RuleId.KingsHand,
  RuleId.HuntingMaster,
  RuleId.CrownJeweler,
  RuleId.KingsGreatArmorer,
  RuleId.PioneerOfTheKingdom
]

export const hasJustChosen = ({ rules }: TableContext) => getView(rules) === View.Chosen

/** The index of the hero someone reads */
export const getReadHero = ({ rules }: TableContext) => {
  const view = getView(rules)
  return view !== undefined && view >= View.Hero ? view - View.Hero : undefined
}

const biddingRules: (RuleId | undefined)[] = [undefined, RuleId.EnterDwarves, RuleId.Bids, RuleId.EndOfAge]

export const isBidding = ({ rules }: TableContext) => biddingRules.includes(rules.game.rule?.id)

/** The tavern where the players are choosing a card: it grows, and the other two step back */
export const getOpenTavern = (context: TableContext): Tavern | undefined => {
  const { rules } = context
  if (isBidding(context)) return undefined
  const tavern: Tavern | undefined = rules.remind(Memory.Tavern)
  if (tavern === undefined) return undefined
  // During the distinctions of the end of an age, nothing is left on the last tavern
  const hasCards = rules.material(MaterialType.Card).location(LocationType.Tavern).locationId(tavern).length > 0
  const hasCoins = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).locationId(tavern).length > 0
  return hasCards || hasCoins ? tavern : undefined
}

/** With Uline, you choose your coin when the others have revealed theirs */
export const isLateBidding = ({ rules, player }: TableContext) =>
  player !== undefined && rules.game.rule?.id === RuleId.UlineBid && rules.getActivePlayer() === player

/** While you are bidding, the first place without a coin: the taverns, then the pouch */
export const getNextBid = ({ rules, player }: TableContext): PlayerBoardSpace | undefined => {
  if (isLateBidding({ rules, player })) return rules.remind(Memory.Tavern)
  if (player === undefined || rules.game.rule?.id !== RuleId.Bids || !rules.isTurnToPlay(player)) return undefined
  const bids = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).player(player)
  return tokenSpaces.find((space) => !bids.locationId(space).length)
}

/** The coin of your hand you have just touched, that waits for its place */
export const getSelectedCoin = ({ rules, player }: TableContext): number | undefined =>
  rules.game.rule?.id === RuleId.Bids ? rules.material(MaterialType.Coin).location(LocationType.Hand).player(player).selected().getIndexes()[0] : undefined

/** Before the first card is taken, then on each turn: the coins and the gems are the ones of the bids */
const orderRules: (RuleId | undefined)[] = [RuleId.BidRevelation, RuleId.UlineBid, RuleId.ElvalandTurn]

/** The last order of a turn that was sure, and the tavern it was for */
let lastQueue: { key: string; queue: PlayerId[] } | undefined

/**
 * The order of the turn once every coin is revealed, the order of the seats before.
 * It stays the same until the next tavern, although the coins are improved, the tied players trade their gems, and the coins go back in hand
 */
export const getQueue = ({ rules }: TableContext): PlayerId[] => {
  const tavern = rules.remind(Memory.Tavern)
  const key = [rules.players, rules.remind(Memory.Round), tavern].join()
  const coins = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).locationId(tavern)
  const isSure = orderRules.includes(rules.game.rule?.id) && coins.length === rules.players.length
  if (!isSure && lastQueue?.key === key) return lastQueue.queue
  const isRevealed = coins.getItems().every((item) => item.id !== undefined && item.location.rotation)
  if (!isRevealed) return rules.players
  // While two gems are traded, a player has none for a moment
  const turnOrder = new TurnOrder(rules.game)
  const getGem = (player?: PlayerId): number => rules.material(MaterialType.Gem).player(player).getItem()?.id ?? 0
  const order = orderBy(coins.getItems(), [(coin) => turnOrder.getCoinValue(coin), (coin) => getGem(coin.location.player)], ['desc', 'desc']).map(
    (coin) => coin.location.player!
  )
  const queue = [...order, ...rules.players.filter((player: PlayerId) => !order.includes(player))]
  if (isSure) lastQueue = { key, queue }
  return queue
}

const coinRules: (RuleId | undefined)[] = [RuleId.TransformCoin, RuleId.Grid, RuleId.TradeCoin]

/** You are exchanging one of your coins */
export const isChoosingCoin = ({ rules, player }: TableContext) =>
  player !== undefined && coinRules.includes(rules.game.rule?.id) && rules.getActivePlayer() === player

/** How many ways you have to improve a coin, or to exchange two */
export const countCoinChoices = (context: TableContext) => {
  if (!isChoosingCoin(context)) return 0
  const coins = context.rules.material(MaterialType.Coin).player(context.player)
  if (context.rules.game.rule?.id !== RuleId.TradeCoin) return coins.filter((coin) => !isExchangeCoin(coin)).length
  // Only Uline chooses, among the coins in her hand
  const count = coins.location(LocationType.Hand).length
  return count > 2 ? (count * (count - 1)) / 2 : 0
}

const isPouch = (space?: PlayerBoardSpace) => space === PlayerBoardSpace.Pouch1 || space === PlayerBoardSpace.Pouch2

/** The places of the pouch that hold a coin: 0 and 1 */
export const getFullPouchCells = (player: PlayerId | undefined, { rules }: TableContext) =>
  rules
    .material(MaterialType.Coin)
    .location(LocationType.PlayerBoard)
    .player(player)
    .locationId(isPouch)
    .getItems()
    .map(({ location }): number => (location.id === PlayerBoardSpace.Pouch1 ? 0 : 1))

/** Until the end of the turn: the last coin has time to land in the pouch before the table changes */
const isStillBidding = (player: PlayerId | undefined, { rules }: TableContext) => player !== undefined && rules.game.rule?.id === RuleId.Bids && rules.isTurnToPlay(player)

/** Once the three bids are placed, only the two coins of the pouch are left */
export const isOnlyPouch = (player: PlayerId | undefined, context: TableContext) =>
  !isStillBidding(player, context) &&
  context.rules.material(MaterialType.Coin).player(player).location(LocationType.Hand).length + getFullPouchCells(player, context).length <= 2

/** You can also bid while you look at your army: the signs of the taverns are above it */
export const isBiddingFromArmy = (context: TableContext) => isStillBidding(context.player, context) && isShown(context.player, context) && isArmyAsked(context)

/** Until the bids of the player displayed are placed, their coins are what matters */
export const isPlacingBids = (context: TableContext) => {
  const { rules } = context
  if (rules.game.rule?.id === RuleId.EnterDwarves) return true
  return isStillBidding(getShownPlayer(context), context)
}

/** A line of cards per tavern, for 3 players even when there are only 2 */
export const getSeats = ({ rules }: TableContext) => Math.max(3, rules.players.length)

/** The players in the order of the table, yours first */
export const getSeat = (player: PlayerId, context: TableContext) => {
  const { players } = context.rules
  return (players.indexOf(player) - players.indexOf(getMe(context)) + players.length) % players.length
}
