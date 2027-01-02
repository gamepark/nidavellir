import { Card } from '../../cards/Cards'
import { PlayerId } from '../../player/Player'
import { Camp } from './Camp'
import { MaterialType } from '../../material/MaterialType'
import { LocationType } from '../../material/LocationType'
import { orderBy, sumBy } from 'es-toolkit/compat'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { Material, MaterialGame, MaterialRulesPart } from '@gamepark/rules-api'

/** Jarika adds 2 to every exchange or transformation of her player */
export const getJarikaBonus = (game: MaterialGame, player?: PlayerId) => (player !== undefined && new Camp(game).hasCard(player, Card.Jarika) ? 2 : 0)

export class ExchangeCoin extends MaterialRulesPart {
  constructor(
    game: MaterialGame,
    readonly coins: Material,
    readonly bonus?: number
  ) {
    super(game)
  }

  /** The lowest coin of the treasure that is worth at least the value, or the highest one if there is none */
  get treasureCoin() {
    const value = this.value
    const treasure = this.material(MaterialType.Coin).location(LocationType.Treasure)
    const coins = orderBy(
      treasure.entries.map(([index, { id, location }]) => ({ index, value: Coins[id as Coin].value, z: location.z })),
      ['value', 'z'],
      ['asc', 'desc']
    )
    const coin = coins.find((coin) => coin.value >= value) ?? coins[coins.length - 1]
    return treasure.index(coin?.index)
  }

  get value() {
    return sumBy(this.coins.getItems<Coin>(), (c) => Coins[c.id].value) + (this.bonus ?? 0) + getJarikaBonus(this.game, this.coins.getItem()?.location.player)
  }
}
