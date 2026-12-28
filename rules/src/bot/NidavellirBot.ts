import { isDeleteItemType, isStartPlayerTurn, isStartRule, isStartSimultaneousRule, MaterialGame, MaterialMove, RandomBot } from '@gamepark/rules-api'
import { maxBy } from 'es-toolkit/compat'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { taverns } from '../material/Tavern'
import { NidavellirRules } from '../NidavellirRules'
import { PlayerId } from '../player/Player'
import { Memory } from '../rules/Memory'
import { RuleId } from '../rules/RuleId'
import { ArmyValue } from './ArmyValue'
import { BidPlanner } from './BidPlanner'

type Game = MaterialGame<PlayerId, MaterialType, LocationType>
type Move = MaterialMove<PlayerId, MaterialType, LocationType>

/** A game is plain JSON, and this is by far the fastest way to copy it */
const clone = (game: Game): Game => JSON.parse(JSON.stringify(game))

/** The choices that the bot also plays in its head when they follow the move it looks at */
const followedRules: RuleId[] = [RuleId.RecruitHero, RuleId.TransformCoin, RuleId.Thrud, RuleId.Grid, RuleId.Bonfur, RuleId.Dagda]
const MAX_DEPTH = 1

export enum BotLevel {
  Easy = 1,
  Normal,
  Hard
}

/** The points below which the bot does not always see that a move is better than another one: it stays beatable, and does not always play the same way */
const hesitations: Record<BotLevel, number> = {
  [BotLevel.Easy]: 18,
  [BotLevel.Normal]: 6,
  [BotLevel.Hard]: 0.5
}

/** The moves that belong to the turn of the player: anything else ends what the bot plays in its head */
const isEndOfTurn = (rule: RuleId) => [RuleId.EndOfTurn, RuleId.EnterDwarves, RuleId.EndOfAge, RuleId.BidRevelation, RuleId.ElvalandTurn, RuleId.Bids].includes(rule)

/**
 * Plays each legal move in its head, and keeps the one that makes its army worth the most.
 * It never looks at what is hidden from its player: it works on their view of the game.
 */
export class NidavellirBot extends RandomBot<Game, Move, PlayerId> {
  constructor(
    playerId: PlayerId,
    private readonly level: BotLevel = BotLevel.Normal
  ) {
    super(NidavellirRules, playerId)
  }

  override run(game: Game): Move[] {
    const moves = this.getLegalMoves(game)
    if (moves.length < 2) return super.run(game)
    const view = this.getView(game)
    const move = this.getBid(view) ?? this.getReservation(view, moves) ?? this.getBestMove(view, moves)
    return [move]
  }

  /** Nothing is shared with the real game: the bot can play on it */
  private getView(game: Game): Game {
    return clone(new NidavellirRules(game).getView(this.player) as Game)
  }

  private getBid(view: Game): Move | undefined {
    const rule = view.rule?.id
    if (rule !== RuleId.Bids && rule !== RuleId.UlineBid) return undefined
    const planner = new BidPlanner(view, this.player, (tavern) => this.getTavernValues(view, tavern))
    return rule === RuleId.Bids ? planner.nextMove : planner.lateBid
  }

  /** The game as if the player was the first one to choose in this tavern. The bids are not known yet: only one of its own coins is there */
  private getGameInTavern(view: Game, tavern: number): Game {
    const game = clone(view)
    game.rule = { id: RuleId.ElvalandTurn, player: this.player }
    game.memory[Memory.Tavern] = tavern
    const coins = (game.items[MaterialType.Coin] ?? []).filter(({ location }) => location.type === LocationType.PlayerBoard || location.type === LocationType.Hand)
    for (const coin of coins) coin.location = { type: LocationType.Hand, player: coin.location.player }
    const mine = coins.find(({ location }) => location.player === this.player)
    if (mine) mine.location = { type: LocationType.PlayerBoard, id: tavern, player: this.player }
    return game
  }

  /** What each card of a tavern would bring, the best one first. The first player can also go to the camp */
  private getTavernValues(view: Game, tavern: number): number[] {
    const game = this.getGameInTavern(view, tavern)
    const nothing = new ArmyValue(game, this.player).value
    const cards = this.getCardValues(game)
    const [first, ...others] = cards.filter(({ from }) => from === LocationType.Tavern).map(({ value }) => value - nothing).sort((a, b) => b - a)
    return first === undefined ? [] : [Math.max(...cards.map(({ value }) => value - nothing)), ...others]
  }

  /** The best way to take each card of the current tavern, or of the camp */
  private getCardValues(game: Game) {
    const values = new Map<number, number>()
    for (const move of new NidavellirRules(game).getLegalMoves(this.player)) {
      if (!('itemIndex' in move) || typeof move.itemIndex !== 'number') continue
      const from = game.items[MaterialType.Card]?.[move.itemIndex].location
      if (move.itemType !== MaterialType.Card || !from || ('location' in move && move.location?.x === 0)) continue
      values.set(move.itemIndex, Math.max(values.get(move.itemIndex) ?? -Infinity, this.getMoveValue(game, move, MAX_DEPTH)))
    }
    return Array.from(values, ([card, value]) => ({ card, value, from: game.items[MaterialType.Card]![card].location.type }))
  }

  /** Loki keeps the card the bot wants the most, while there is a real difference with the others */
  private getReservation(view: Game, moves: Move[]): Move | undefined {
    if (view.rule?.id !== RuleId.Loki) return undefined
    const cards = taverns.flatMap((tavern) => this.getCardValues(this.getGameInTavern(view, tavern))).filter(({ from }) => from === LocationType.Tavern)
    const best = maxBy(cards, ({ value }) => value)
    return moves.find((move) => 'location' in move && move.location?.type === LocationType.OnCard && move.location.parent === best?.card)
  }

  private getBestMove(view: Game, moves: Move[]): Move {
    return maxBy(moves, (move) => this.getMoveValue(view, move, MAX_DEPTH) + hesitations[this.level] * Math.random()) ?? moves[0]
  }

  private getMoveValue(view: Game, move: Move, depth: number): number {
    const game = clone(view)
    const rules = new NidavellirRules(game, { player: this.player })
    this.play(rules, move)
    // The token of Thor saves a card: it is better kept for one that matters
    const cost = isDeleteItemType(MaterialType.PowerToken)(move) ? 6 : 0
    if (depth > 0 && followedRules.includes(game.rule!.id) && game.rule!.player === this.player) {
      const next = rules.getLegalMoves(this.player)
      if (next.length) return Math.max(...next.map((other) => this.getMoveValue(game, other, depth - 1))) - cost
    }
    return new ArmyValue(game, this.player).value - cost
  }

  /** The move, and what it causes until someone has to choose. What the player could not foresee is not played */
  private play(rules: NidavellirRules, move: Move) {
    const moves = [move]
    while (moves.length) {
      const next = moves.shift()!
      if (isStartSimultaneousRule(next)) return
      if (isStartPlayerTurn(next) && next.player !== this.player) return
      if ((isStartRule(next) || isStartPlayerTurn(next)) && isEndOfTurn(next.id)) return
      if (rules.isUnpredictableMove(next, this.player)) continue
      moves.unshift(...(rules.play(next, { player: this.player }) as Move[]))
    }
  }
}
