import { Material } from '@gamepark/rules-api'
import { LocationType } from '../../material/LocationType'
import { TransformCoinsRules } from '../effect/TransformCoinsRules'

/** Each coin gets +2, in the order of the board. With Uline, the coins in hand come last, in the order her player chooses */
export class HrungnirRules extends TransformCoinsRules {
  get bonuses() {
    return this.playerCoins.getIndexes().map(() => 2)
  }

  getCoins(coins: Material) {
    const board = coins.location(LocationType.PlayerBoard)
    return board.length ? board.minBy((coin) => coin.location.id) : coins
  }
}
