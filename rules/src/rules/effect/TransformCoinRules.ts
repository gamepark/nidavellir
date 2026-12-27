import { isMoveItemType, isStartPlayerTurn, ItemMove, Location, MaterialItem, MaterialMove, RuleMove } from '@gamepark/rules-api'
import { CoinColor } from '../../coins/CoinDescription'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { isExchangeCoin } from '../../utils/coin.utils'
import { CoinGains } from '../helpers/CoinGains'
import { ExchangeCoin, getJarikaBonus } from '../helpers/ExchangeCoin'
import PlayerTurn from '../helpers/PlayerTurn'
import { Memory } from '../Memory'
import { RuleId } from '../RuleId'
import { EffectRule } from './EffectRule'

export class TransformCoinRules extends EffectRule {
  onRuleEnd(move?: RuleMove) {
    // With an expansion, another transformation can come right after this one: its bonus is already there
    if (move && isStartPlayerTurn(move) && move.id === RuleId.TransformCoin && new PlayerTurn(this.game, this.player).hasExpansion) return []
    this.forget(Memory.TransformBonus)
    return []
  }

  getPlayerMoves() {
    return this.material(MaterialType.Coin)
      .player(this.player)
      .filter((item) => !isExchangeCoin(item))
      .moveItems((item: MaterialItem) => {
        const coin = Coins[item.id as Coin]
        if (coin.color === CoinColor.Bronze) return { type: LocationType.Discard, id: MaterialType.Coin }
        return { type: LocationType.Treasure }
      })
  }

  beforeItemMove(move: ItemMove) {
    if (isMoveItemType(MaterialType.Coin)(move) && move.location.type !== LocationType.Hand && move.location.type !== LocationType.PlayerBoard) {
      const coin = this.material(MaterialType.Coin).getItem(move.itemIndex)
      this.memorize(Memory.TransformedCoinItemLocation, coin.location)

      // persist only if the coin is visible & for the current location
      if (coin.location.rotation && this.tavern === coin.location.id) {
        this.memorize(Memory.DiscardedCoin, { tavern: coin.location.id, id: coin.id }, this.player)
      }
    }

    return []
  }

  saveCoins(oldCoin: MaterialItem, newCoin: MaterialItem) {
    const oldCoinValue = Coins[oldCoin.id as Coin].value
    const newCoinValue = Coins[newCoin.id as Coin].value
    this.memorize(Memory.MaxCoinId, (maximumCoin: Coin) => (newCoinValue > Coins[maximumCoin].value ? newCoin.id : maximumCoin), this.player)
    this.memorize(Memory.TotalCoinValue, (total = 0) => total - oldCoinValue + newCoinValue, this.player)
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }

  afterItemMove(move: ItemMove) {
    if (isMoveItemType(MaterialType.Coin)(move)) {
      if (move.location.type !== LocationType.Hand && move.location.type !== LocationType.PlayerBoard) {
        const location = this.transformedCoinLocation
        this.forget(Memory.TransformedCoinItemLocation)
        const oldCoin = this.material(MaterialType.Coin).index(move.itemIndex)
        const newCoin = new ExchangeCoin(this.game, oldCoin, this.additionalValue).treasureCoin
        const wantedValue = Coins[oldCoin.getItem<Coin>()!.id].value + this.additionalValue
        // The arrival of the new coin ends this rule: Svafa has to progress before
        const moves: MaterialMove[] = new CoinGains(this.game, this.player).save(newCoin.getItem()!, oldCoin.getItem()!, wantedValue)
        moves.push(...newCoin.moveItems(location))
        this.saveCoins(oldCoin.getItem()!, newCoin.getItem()!)

        if (location.type === LocationType.Hand && this.mustShuffleHand) {
          moves.push(this.material(MaterialType.Coin).player(location.player).location(LocationType.Hand).shuffle())
        }

        return moves
      }

      return this.end
    }

    return []
  }

  get transformedCoinLocation() {
    return this.remind<Location>(Memory.TransformedCoinItemLocation)
  }

  get mustShuffleHand() {
    return true
  }

  get additionalValue(): number {
    return this.remind(Memory.TransformBonus) + getJarikaBonus(this.game, this.player)
  }
}
