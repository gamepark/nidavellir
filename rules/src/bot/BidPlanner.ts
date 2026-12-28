import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { sum } from 'es-toolkit/compat'
import { Coins } from '../coins/Coins'
import { Coin } from '../material/Coin'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerBoardSpace, tokenSpaces } from '../material/PlayerBoardSpace'
import { taverns } from '../material/Tavern'
import { PlayerId } from '../player/Player'
import { TurnOrder } from '../rules/helpers/TurnOrder'
import { Memory } from '../rules/Memory'
import { ArmyValue } from './ArmyValue'

type Plan = { coin: number; space: PlayerBoardSpace }[]

/** What a coin is worth later for whoever does not play it now */
const COIN_COST = 0.15

/**
 * Chooses the coins to bid. The bot only counts what everybody can see: what the cards of the taverns are worth to it, and the total of the coins of the others
 */
export class BidPlanner extends MaterialRulesPart {
  constructor(
    game: ConstructorParameters<typeof MaterialRulesPart>[0],
    readonly player: PlayerId,
    /** What each card of a tavern is worth to the player, the best one first */
    readonly getCardValues: (tavern: number) => number[]
  ) {
    super(game)
  }

  /** One coin after the other. Those that are already placed stay where they are */
  get nextMove(): MaterialMove | undefined {
    const [next] = this.bestPlan
    return next && this.material(MaterialType.Coin).index(next.coin).moveItem({ type: LocationType.PlayerBoard, id: next.space, player: this.player })
  }

  /** The bet of Uline: the coins of the others are known */
  get lateBid(): MaterialMove | undefined {
    const tavern: number = this.remind(Memory.Tavern)
    const values = this.getCardValues(tavern)
    const coins = this.hand
    const best = coins.getIndexes().reduce<{ coin: number; value: number } | undefined>((best, coin) => {
      const value = this.getValue(coin)
      const others = coins.getIndexes().filter((index) => index !== coin)
      const exchange = value === 0 && others.length >= 2 ? this.getExchangeValue(others.map((index) => this.getValue(index)).sort((a, b) => b - a).slice(0, 2)) : 0
      const total = this.getPickValue(values, this.countPlayersBefore(value)) + exchange - COIN_COST * value
      return !best || total > best.value ? { coin, value: total } : best
    }, undefined)
    return best && coins.index(best.coin).moveItem({ type: LocationType.PlayerBoard, id: tavern, player: this.player })
  }

  private get coins() {
    return this.material(MaterialType.Coin).player(this.player)
  }

  private get hand() {
    return this.coins.location(LocationType.Hand)
  }

  private getValue(coin: number) {
    return Coins[this.material(MaterialType.Coin).getItem<Coin>(coin).id].value
  }

  private get gem(): number {
    return this.getGem(this.player)
  }

  private getGem(player: PlayerId): number {
    return this.material(MaterialType.Gem).player(player).getItem()!.id
  }

  private get opponents() {
    return this.game.players.filter((player) => player !== this.player)
  }

  private get bestPlan(): Plan {
    const board = this.coins.location(LocationType.PlayerBoard)
    const placed: Plan = board.getIndexes().map((coin) => ({ coin, space: board.getItem(coin).location.id }))
    const free = tokenSpaces.filter((space) => !placed.some((bid) => bid.space === space))
    const hand = this.hand.getIndexes()
    if (!hand.length) return []
    // Without the exchange coin, that Járnglófi takes away, a space stays empty
    const coins: (number | undefined)[] = [...hand, ...Array.from({ length: Math.max(0, free.length - hand.length) }, () => undefined)]
    const plans = getPermutations(coins, free.length).map((bids) => bids.flatMap((coin, i) => (coin === undefined ? [] : [{ coin, space: free[i] }])))
    const cardValues = new Map(taverns.map((tavern) => [tavern as number, this.getCardValues(tavern)]))
    let best = plans[0]
    let bestValue = -Infinity
    for (const plan of plans) {
      // A little chance, or the others would always know what is coming
      const value = this.getPlanValue([...placed, ...plan], cardValues) + 1.5 * Math.random()
      if (value > bestValue) {
        best = plan
        bestValue = value
      }
    }
    return best
  }

  private getPlanValue(plan: Plan, cardValues: Map<number, number[]>) {
    const bids = plan.filter(({ space }) => cardValues.has(space))
    const exchange = bids.some(({ coin }) => this.getValue(coin) === 0)
    const pouch = plan.filter(({ space }) => !cardValues.has(space)).map(({ coin }) => this.getValue(coin))
    return sum(bids.map(({ coin, space }) => this.getExpectedPick(cardValues.get(space)!, this.getValue(coin)))) + (exchange ? this.getExchangeValue(pouch) : 0)
  }

  /** The new coin is worth both coins, and replaces the best one: the player gains the value of the other one */
  private getExchangeValue(coins: number[]) {
    return (coins.length === 2 ? Math.min(...coins) : 0) * (1 + 1.2 * new ArmyValue(this.game, this.player).remainingTime)
  }

  private getExpectedPick(values: number[], coin: number) {
    // The chances to play after 0, 1, 2... players
    let chances = [1]
    for (const opponent of this.opponents) {
      const isBefore = this.getChancesToBeBefore(opponent, coin)
      chances = [...chances, 0].map((chance, i) => chance * (1 - isBefore) + (chances[i - 1] ?? 0) * isBefore)
    }
    return sum(chances.map((chance, before) => chance * this.getPickValue(values, before)))
  }

  /** The others do not always want the same card */
  private getPickValue(values: number[], before: number) {
    if (!values.length) return 0
    const last = values.length - 1
    return 0.6 * values[Math.min(before, last)] + 0.4 * values[Math.min(Math.floor(before / 2), last)]
  }

  /** The first coins are the same for everybody. What an opponent gained since is most often in a single coin */
  private getChancesToBeBefore(opponent: PlayerId, coin: number) {
    const gained = Math.max(0, this.remind(Memory.TotalCoinValue, opponent) - 14)
    const coins = [0, 2, 3, 4 + gained * 0.3, 5 + gained * 0.7]
    return sum(coins.map((other) => (other > coin ? 1 : other === coin && this.getGem(opponent) > this.gem ? 1 : 0))) / coins.length
  }

  private countPlayersBefore(coin: number) {
    const order = new TurnOrder(this.game)
    return order.tavernCoins
      .getItems()
      .filter((item) => item.location.player !== this.player)
      .filter((item) => {
        const value = order.getCoinValue(item)
        return value > coin || (value === coin && this.getGem(item.location.player!) > this.gem)
      }).length
  }
}

const getPermutations = <T>(items: T[], size: number): T[][] => {
  if (size === 0) return [[]]
  return items.flatMap((item, i) => getPermutations([...items.slice(0, i), ...items.slice(i + 1)], size - 1).map((others) => [item, ...others]))
}
