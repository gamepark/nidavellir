import { MaterialGame, MaterialItem, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card } from '../../cards/Cards'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { PlayerId } from '../../player/Player'
import { Memory } from '../Memory'
import { Mythology } from './Mythology'

const HIGH_COIN = 15
const FIRST_COINS = [2, 3, 4, 5]

/** What the expansions remember when a player gets a better coin */
export class CoinGains extends MaterialRulesPart {
  constructor(
    game: MaterialGame,
    readonly player: PlayerId
  ) {
    super(game)
  }

  get hasExpansion() {
    return !!this.remind(Memory.Thingvellir) || !!this.remind(Memory.Idavoll)
  }

  get values(): number[] {
    return this.remind<number[] | undefined>(Memory.CoinValues, this.player) ?? FIRST_COINS
  }

  /** For Draupnir */
  get highCoins() {
    return this.values.filter((value) => value >= HIGH_COIN).length
  }

  /** @param wantedValue what the player should have had: anything more makes Svafa progress */
  save(newCoin: MaterialItem, oldCoin: MaterialItem, wantedValue: number): MaterialMove[] {
    const newValue = Coins[newCoin.id as Coin].value
    if (this.hasExpansion) {
      const values = this.values.slice()
      values.splice(values.indexOf(Coins[oldCoin.id as Coin].value), 1, newValue)
      this.memorize(Memory.CoinValues, values, this.player)
    }
    return new Mythology(this.game).advance(this.player, Card.Svafa, newValue - wantedValue)
  }
}
