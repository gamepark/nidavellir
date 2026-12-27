import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card, CardId } from '../../cards/Cards'
import { MaterialType } from '../../material/MaterialType'
import { RuleId } from '../RuleId'
import { Mythology } from './Mythology'

/** Once the cards have entered, and before the bids: Loki first, then Freya */
export class StartOfRound extends MaterialRulesPart {
  get nextMoves(): MaterialMove[] {
    const mythology = new Mythology(this.game)
    const loki = mythology.getPowerOwner(Card.Loki)
    if (this.game.rule?.id === RuleId.EnterDwarves && loki !== undefined) return [this.startPlayerTurn(RuleId.Loki, loki)]
    const freya = mythology.getPowerOwner(Card.Freya)
    if (this.game.rule?.id !== RuleId.Freya && freya !== undefined) return [this.startPlayerTurn(RuleId.Freya, freya)]
    return [this.startSimultaneousRule(RuleId.Bids, this.playersThatMustBid)]
  }

  get playersThatMustBid() {
    return this.game.players.filter((player) => {
      const uline = this.material(MaterialType.Card)
        .id((id: CardId) => id.front === Card.Uline)
        .player(player)

      return !uline.length
    })
  }
}
