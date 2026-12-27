import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace, tokenSpaces } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { Camp } from '@gamepark/nidavellir/rules/helpers/Camp'
import { Mythology } from '@gamepark/nidavellir/rules/helpers/Mythology'
import { TurnOrder } from '@gamepark/nidavellir/rules/helpers/TurnOrder'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { isExchangeCoin } from '@gamepark/nidavellir/utils/coin.utils'
import { GameViews, getGameView, MaterialContext } from '@gamepark/react-game'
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
  /** Everything that was discarded, to look at or to choose from */
  Discard,
  /** Cards to choose from: drawn, or at the camp */
  Cards,
  /** The class where a card goes */
  Class,
  Odin,
  /** Loki or Freya, under the taverns */
  God,
  Enrollment,
  /** Your army must lose a card, and Thor can prevent it */
  Thor,
  /** The card that Frigg replaces */
  Frigg,
  /** What the expansions of the game add, opened from its button */
  Expansions,
  /** The tutorial shows the gems in the middle of the table */
  Gems,
  /** The armies of all the players, class by class */
  Armies,
  /** From here, a whole army, in place of the taverns: the id of its player is added */
  WholeArmy = 200,
  /** What the game shows when nobody looks at something else: the three taverns, or from here, the one that is open: its id is added */
  Taverns = 300,
  /** From here, a hero to read: its index is added */
  Hero = 1000,
  /** From here, a card of a tavern that can lie under a giant: its index is added */
  Giant = 5000
}

export const isPlayerView = (view?: number): view is PlayerId => view !== undefined && view < View.Heroes

const isGameView = (view: number) => view >= View.Taverns && view < View.Hero

/** What someone asked to look at. Nothing when it is what the game shows */
const getView = (rules: MaterialRules) => {
  const { view } = rules.game as { view?: number }
  return view === undefined || isGameView(view) ? undefined : view
}

/** The moments of a round: the framework goes from one to the next, with the time to see each of them (see GameViews) */
export const gameViews: GameViews<number, MaterialRules> = {
  getView: (rules) => View.Taverns + (findOpenTavern({ rules }) ?? 0),
  hold: 700,
  transition: 600
}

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
  if (current === View.MyArmy || current === View.Chosen || current === View.Gems || isWholeArmy(context)) return undefined
  if (current !== undefined && current >= View.Giant) return View.Giant
  if (current !== undefined && current >= View.Hero) return View.Heroes
  const view = current === getMe(context) ? undefined : current
  if (view !== undefined) return isPlayerView(view) ? undefined : view
  return getNeededView(context)
}

/** What the game asks to look at now: it opens by itself */
export const getNeededView = (context: TableContext): View | undefined => {
  const { rules } = context
  if (distinctionRules.includes(rules.game.rule?.id)) return View.Distinctions
  if (context.player === undefined || !rules.isTurnToPlay(context.player)) return undefined
  const view = neededViews[rules.game.rule?.id as RuleId]
  if (view === View.Thor && !canUseThor(context)) return undefined
  return view ?? (countCoinChoices(context) ? View.Treasure : undefined)
}

/** What the active player needs to make up their mind */
const neededViews: Partial<Record<RuleId, View>> = {
  [RuleId.RecruitHero]: View.Heroes,
  [RuleId.DrawCard]: View.Cards,
  [RuleId.Frigg]: View.Cards,
  [RuleId.Skymir]: View.Cards,
  [RuleId.PickCamp]: View.Cards,
  [RuleId.PickDiscard]: View.Discard,
  [RuleId.Thrud]: View.Class,
  [RuleId.Ylud]: View.Class,
  [RuleId.PlaceSpecialCard]: View.Class,
  [RuleId.Olrun]: View.Class,
  [RuleId.Odin]: View.Odin,
  [RuleId.Loki]: View.God,
  [RuleId.Freya]: View.God,
  [RuleId.EnrollmentOrder]: View.Enrollment,
  [RuleId.Enrollment]: View.Enrollment,
  [RuleId.Bonfur]: View.Thor,
  [RuleId.Dagda]: View.Thor,
  [RuleId.HofudDiscard]: View.Thor,
  [RuleId.Brisingamens]: View.Thor
}

/** You choose a column of your army, for a card or for what it follows */
export const isChoosingColumn = (context: TableContext) => getNeededView(context) === View.Class && getShownPlayer(context) === context.player && !hasJustChosen(context)

/** The classes for which a giant of the player on display waits for a card */
export const getWaitingGiants = (context: TableContext) => {
  const mythology = new Mythology(context.rules.game)
  const player = getShownPlayer(context)
  return dwarfTypes.flatMap((type) => {
    const giant = mythology.getGiant(player, type)
    return giant === undefined ? [] : [{ type, giant }]
  })
}

/** What hangs above the columns: the plates of a choice, or the tokens of the giants */
export const plate = { portrait: 7, landscape: 6.6, ratio: 60 / 56 }
export const giantToken = 4.6

/** The room it needs there */
export const getRoomAboveArmy = (context: TableContext, plateWidth: number) => {
  if (isChoosingColumn(context)) return plateWidth * plate.ratio
  return getWaitingGiants(context).length ? giantToken * 0.6 : 0
}

export const canUseThor = ({ rules, player }: TableContext) => player !== undefined && new Mythology(rules.game).hasPower(player, Card.Thor)

/** These ones only take a part of the table: the rest of it can still be played */
export const isPanel = (context: TableContext, view = getOpenView(context)) =>
  view !== undefined && (panelViews.includes(view) || (view === View.Treasure && !countCoinChoices(context)))

const overTaverns = [View.Cards, View.Class, View.Enrollment, View.Thor]
const panelViews = [...overTaverns, View.God, View.Frigg]

/** You choose for your army: it stays in sight below the question, that takes the place of the taverns */
export const isOverTavernsAsked = (context: TableContext) => overTaverns.includes(getOpenView(context)!)

/** What is open is in front of the table */
export const isTableCovered = (context: TableContext) => getOpenView(context) !== undefined && !isPanel(context)

/** The troops are evaluated at the end of the first age: everybody watches */
const distinctionRules: (RuleId | undefined)[] = [
  RuleId.KingsHand,
  RuleId.HuntingMaster,
  RuleId.CrownJeweler,
  RuleId.KingsGreatArmorer,
  RuleId.PioneerOfTheKingdom
]

export const isGemShowcase = ({ rules }: TableContext) => getView(rules) === View.Gems

export const hasJustChosen = ({ rules }: TableContext) => getView(rules) === View.Chosen

/** The index of the hero someone reads */
export const getReadHero = ({ rules }: TableContext) => {
  const view = getView(rules)
  return view !== undefined && view >= View.Hero && view < View.Giant ? view - View.Hero : undefined
}

/** The index of the card that can lie under a giant */
export const getGiantCard = ({ rules }: TableContext) => {
  const view = getView(rules)
  return view !== undefined && view >= View.Giant ? view - View.Giant : undefined
}

/** Freya swaps two cards: the first one you touched */
export const getSwappedCard = ({ rules }: TableContext): number | undefined =>
  rules.game.rule?.id === RuleId.Freya ? rules.material(MaterialType.Card).location(LocationType.Tavern).selected().getIndexes()[0] : undefined

export const hasCamp = ({ rules }: TableContext) => !!rules.remind(Memory.Thingvellir)
export const hasExpansion = ({ rules }: TableContext) => !!rules.remind(Memory.Thingvellir) || !!rules.remind(Memory.Idavoll)

/** The first player of the tavern, or the owner of Fafnir Báleygr, can still go to the camp */
export const isCampOpen = (context: TableContext) => {
  const { rules } = context
  if (!hasCamp(context) || rules.remind(Memory.CampVisited)) return false
  const rule = rules.game.rule?.id
  if (rule === RuleId.BidRevelation || rule === RuleId.UlineBid) return true
  return rule === RuleId.ElvalandTurn && new Camp(rules.game).canVisit(rules.getActivePlayer()!)
}

const biddingRules: (RuleId | undefined)[] = [undefined, RuleId.EnterDwarves, RuleId.Loki, RuleId.Freya, RuleId.Bids, RuleId.EndOfAge]

export const isBidding = ({ rules }: TableContext) => biddingRules.includes(rules.game.rule?.id)

/** The tavern where the players are choosing a card: it grows, and the other two step back */
export const getOpenTavern = ({ rules }: TableContext): Tavern | undefined => (getGameView<number>(rules) ?? gameViews.getView(rules)!) - View.Taverns || undefined

const findOpenTavern = (context: TableContext): Tavern | undefined => {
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

/** Some coins are still to be revealed, or the last one has just been: nothing moves until the first player can choose */
export const isRevealing = ({ rules }: TableContext) => rules.game.rule?.id === RuleId.BidRevelation || rules.game.rule?.id === RuleId.UlineBid

/** The last order of a turn that was sure, and the tavern it was for */
let lastQueue: { key: string; queue: PlayerId[] } | undefined

/**
 * The order of the turn once every coin is revealed, even the late one of Uline. The order of the seats before.
 * It stays the same until the next tavern, although the coins are improved, the tied players trade their gems, and the coins go back in hand
 */
export const getQueue = (context: TableContext): PlayerId[] => {
  const { rules } = context
  if (isRevealing(context)) return rules.players
  const tavern = rules.remind(Memory.Tavern)
  const key = [rules.players, rules.remind(Memory.Round), tavern].join()
  const coins = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).locationId(tavern)
  // On each turn, the coins and the gems are the ones of the bids
  const isSure = rules.game.rule?.id === RuleId.ElvalandTurn && coins.length === rules.players.length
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

const coinRules: (RuleId | undefined)[] = [RuleId.TransformCoin, RuleId.Grid, RuleId.TradeCoin, RuleId.Vidofnir, RuleId.Khrad, RuleId.Hrungnir]

/** You are exchanging one of your coins */
export const isChoosingCoin = ({ rules, player }: TableContext) =>
  player !== undefined && coinRules.includes(rules.game.rule?.id) && rules.getActivePlayer() === player

const multipleTransformations: RuleId[] = [RuleId.Vidofnir, RuleId.Khrad, RuleId.Hrungnir]

/** How many ways you have to improve a coin, or to exchange two */
export const countCoinChoices = (context: TableContext) => {
  if (!isChoosingCoin(context)) return 0
  const coins = context.rules.material(MaterialType.Coin).player(context.player)
  // The last transformation leaves no choice: it is played at once
  if (multipleTransformations.includes(context.rules.game.rule!.id)) {
    const count = context.rules.getLegalMoves(context.player!).length
    return count > 1 ? count : 0
  }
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
  if ([RuleId.EnterDwarves, RuleId.Loki, RuleId.Freya].includes(rules.game.rule?.id as RuleId)) return true
  return isStillBidding(getShownPlayer(context), context)
}

/** A line of cards per tavern, for 3 players even when there are only 2 */
export const getSeats = ({ rules }: TableContext) => Math.max(3, rules.players.length)

/** The players in the order of the table, yours first */
export const getSeat = (player: PlayerId, context: TableContext) => {
  const { players } = context.rules
  return (players.indexOf(player) - players.indexOf(getMe(context)) + players.length) % players.length
}
