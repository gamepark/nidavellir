import { isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import { Camp } from '../helpers/Camp'
import PlayerTurn from '../helpers/PlayerTurn'

/** Holda brings a card of the camp */
export class PickCampRules extends EffectRule {
  getPlayerMoves(): MaterialMove[] {
    return new Camp(this.game).getTakeMoves(this.player)
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move)) return []
    return new PlayerTurn(this.game, this.player).onChooseCard(move)
  }
}
