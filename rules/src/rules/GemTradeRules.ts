import { isMoveItemType, ItemMove, MaterialItem, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { keyBy, orderBy } from 'es-toolkit/compat'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerBoardSpace } from '../material/PlayerBoardSpace'
import { Tavern } from './helpers/Tavern'
import { Trade } from './helpers/Trade'
import { Memory } from './Memory'

class GemTradeRules extends MaterialRulesPart {
  onRuleStart() {
    const gems: Record<string, MaterialItem> = keyBy(this.material(MaterialType.Gem).location(LocationType.PlayerBoard).getItems(), (g) => g.location.player!)

    const trading = new Trade(this.game).trades

    const moves = []
    for (const coins of Object.values(trading)) {
      // If there is a tie (more than one player with same coin value
      if (coins.length > 1) {
        moves.push(...this.getGemExchangesMoves(coins, gems))
      }
    }

    return moves
  }

  get allTraded() {
    const trading = new Trade(this.game).trades
    const trades = Object.values(trading)
    return trades.every((trade) =>
      // There is only one player with the coin value
      trade.every((c) => this.remind(Memory.Trade, this.material(MaterialType.Coin).getItem(c).location.player))
    )
  }

  /** The highest gem is traded with the lowest, the second highest with the second lowest... The one of the middle stays with its owner */
  getGemExchangesMoves(coins: number[], gemByPlayer: Record<number, MaterialItem>): MaterialMove[] {
    const players = coins.map((coin) => this.material(MaterialType.Coin).getItem(coin).location.player!)
    const byGem = orderBy(players, (player) => gemByPlayer[player].id)
    const getNewOwner = (player: number) => byGem[byGem.length - 1 - byGem.indexOf(player)]

    return players.flatMap((player) =>
      this.material(MaterialType.Gem)
        .id(gemByPlayer[player].id)
        .moveItems({ type: LocationType.PlayerBoard, id: PlayerBoardSpace.Gem, player: getNewOwner(player) })
    )
  }

  afterItemMove(move: ItemMove) {
    if (!isMoveItemType(MaterialType.Gem)(move)) return []

    this.memorize(Memory.Trade, true, move.location.player)
    if (!this.allTraded) return []

    this.forget(Memory.Trade)
    return new Tavern(this.game).end
  }
}

export { GemTradeRules }
