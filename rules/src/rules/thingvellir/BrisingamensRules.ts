import { isDeleteItemType, isMoveItemType, ItemMove, MaterialMove, PlayerTurnRule } from '@gamepark/rules-api'
import { MaterialType } from '../../material/MaterialType'
import { ArmyDiscard } from '../helpers/ArmyDiscard'
import { RuleId } from '../RuleId'

/** Before the final count, the owner of Brísingamens discards a card of their army */
export class BrisingamensRules extends PlayerTurnRule {
  getPlayerMoves(): MaterialMove[] {
    const army = new ArmyDiscard(this.game, this.player)
    return [...army.discard(army.cards), ...army.thorMoves]
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    return isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.PowerToken)(move) ? [this.startRule(RuleId.EndOfAge)] : []
  }
}
