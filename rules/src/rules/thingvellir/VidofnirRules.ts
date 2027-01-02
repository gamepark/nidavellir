import { Material } from '@gamepark/rules-api'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerBoardSpace } from '../../material/PlayerBoardSpace'
import { isExchangeCoin } from '../../utils/coin.utils'
import { TransformCoinsRules } from '../effect/TransformCoinsRules'

const isPouch = (space?: PlayerBoardSpace) => space === PlayerBoardSpace.Pouch1 || space === PlayerBoardSpace.Pouch2

/** The two coins of the pouch get +2 and +3. When one of them is the exchange coin, the other one gets +5 */
export class VidofnirRules extends TransformCoinsRules {
  get bonuses() {
    const pouch = this.pouch.getItems()
    return pouch.length && pouch.some(isExchangeCoin) ? [5] : [3, 2]
  }

  /** The rulebook says nothing about Uline, whose pouch is empty: she chooses among the coins in hand */
  getCoins(coins: Material) {
    return this.pouch.length ? coins.location(LocationType.PlayerBoard).locationId(isPouch) : coins.location(LocationType.Hand)
  }

  get pouch() {
    return this.material(MaterialType.Coin).player(this.player).location(LocationType.PlayerBoard).locationId(isPouch)
  }
}
