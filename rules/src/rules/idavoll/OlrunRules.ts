import { isCreateItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { Card } from '../../cards/Cards'
import { dwarfTypes } from '../../cards/DwarfType'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import { Mythology } from '../helpers/Mythology'

/** Ölrun follows one class until the end of the game: her player chooses it when she comes */
export class OlrunRules extends EffectRule {
  getPlayerMoves(): MaterialMove[] {
    const parent = new Mythology(this.game).getCard(this.player, Card.Olrun).getIndex()
    return dwarfTypes.map((id) => this.material(MaterialType.ClassToken).createItem({ id, location: { type: LocationType.OnCard, parent, player: this.player } }))
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    return isCreateItemType(MaterialType.ClassToken)(move) ? this.end : []
  }
}
