import { isMoveItemType, ItemMove, MaterialMove, MaterialRulesPart, RuleMove, RuleStep } from '@gamepark/rules-api'
import { Card, CardId } from '../cards/Cards'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Mythology } from './helpers/Mythology'
import { TurnOrder } from './helpers/TurnOrder'
import { Memory } from './Memory'
import { RuleId } from './RuleId'

class BidRevelationRules extends MaterialRulesPart {
  onRuleStart(_move: RuleMove, previousRule?: RuleStep) {
    if (previousRule?.id !== RuleId.UlineBid) {
      this.nextTavern()
    }

    if (this.hasExpansion && !this.coinsToReveal.length) return this.afterRevelation
    return this.coinsToReveal.rotateItems(true)
  }

  afterItemMove(move: ItemMove) {
    if (isMoveItemType(MaterialType.Coin)(move)) {
      const remainingCoins = this.coinsToReveal
      if (remainingCoins.length) return []
      if (this.hasExpansion) return this.afterRevelation
      const playerWithUline = this.material(MaterialType.Card)
        .location(LocationType.CommandZone)
        .id((id: CardId) => id.front === Card.Uline)
        .getItem()

      if (playerWithUline) {
        const tavernCoin = this.material(MaterialType.Coin)
          .location((location) => location.type === LocationType.PlayerBoard && location.id === this.tavern)
          .player(playerWithUline.location.player)

        if (!tavernCoin.length) return [this.startPlayerTurn(RuleId.UlineBid, playerWithUline.location.player!)]
      }

      return this.moveToElvalandTurn
    }

    return []
  }

  get hasExpansion() {
    return !!this.remind(Memory.Thingvellir) || !!this.remind(Memory.Idavoll)
  }

  /** Whoever still has coins in hand bids now: Uline, or someone who gave her back to Odin during this round */
  get afterRevelation(): MaterialMove[] {
    const coins = this.material(MaterialType.Coin)
    const lateBidder = this.game.players.find(
      (player) => coins.location(LocationType.Hand).player(player).length > 0 && !coins.location(LocationType.PlayerBoard).locationId(this.tavern).player(player).length
    )
    if (lateBidder !== undefined) return [this.startPlayerTurn(RuleId.UlineBid, lateBidder)]
    const first = new TurnOrder(this.game).turnOrder[0]
    return [...new Mythology(this.game).advance(first, Card.Brynhildr), this.startPlayerTurn(RuleId.ElvalandTurn, first)]
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }

  nextTavern() {
    const tavern = this.tavern
    if (!tavern || tavern === 3) {
      this.memorize(Memory.Tavern, 1)
      return
    }

    this.memorize(Memory.Tavern, tavern + 1)
  }

  get moveToElvalandTurn(): MaterialMove[] {
    return [this.startPlayerTurn(RuleId.ElvalandTurn, new TurnOrder(this.game).nextPlayer)]
  }

  get coinsToReveal() {
    return this.material(MaterialType.Coin).location(
      (location) => location.type === LocationType.PlayerBoard && location.id === this.tavern && !location.rotation
    )
  }
}

export { BidRevelationRules }
