import { Material } from '@gamepark/rules-api'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { TransformCoinsRules } from '../effect/TransformCoinsRules'

/** The lowest coin gets +10. The player only chooses between two coins of the same value */
export class KhradRules extends TransformCoinsRules {
  get bonuses() {
    return [10]
  }

  getCoins(coins: Material) {
    const lowest = Math.min(...coins.getItems<Coin>().map((coin) => Coins[coin.id].value))
    return coins.filter((coin) => Coins[coin.id as Coin].value === lowest)
  }

  getPlayerMoves() {
    return this.transformations.bonuses.length ? super.getPlayerMoves() : []
  }
}
