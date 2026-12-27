import { Location, MaterialMove, PlayerTurnRule, RuleMove, RuleStep } from '@gamepark/rules-api'
import { RuleId } from './RuleId'
import { isExchangeCoin } from '../utils/coin.utils'
import { MaterialType } from '../material/MaterialType'
import { LocationType } from '../material/LocationType'
import { Memory } from './Memory'
import { Card } from '../cards/Cards'
import { Camp } from './helpers/Camp'
import PlayerTurn from './helpers/PlayerTurn'

export class EndOfTurnRules extends PlayerTurnRule {
  getPlayerMoves(): MaterialMove<number, number, number>[] {
    return []
  }

  onRuleStart<RuleId extends number>(_move: RuleMove<number, RuleId>, _previousRule?: RuleStep): MaterialMove<number, number, number>[] {
    const coin = this.tavernCoin
    // Without its exchange coin, a player may have no bid here
    if (coin && isExchangeCoin(coin) && !new Camp(this.game).hasCard(this.player, Card.Jarnglofi)) {
      return [this.startRule(RuleId.TradeCoin)]
    }

    return new PlayerTurn(this.game, this.player).endOfTurnMoves
  }

  get tavernCoin() {
    const tavern = this.tavern
    const coins = this.material(MaterialType.Coin)
    const coin = coins
      .location((location: Location) => location.type === LocationType.PlayerBoard)
      .locationId(tavern)
      .player(this.player)
      .getItem()

    return coin
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }
}
