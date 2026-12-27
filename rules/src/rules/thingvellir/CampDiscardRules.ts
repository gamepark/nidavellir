import { isDeleteItemType, isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { CardId, isMythology } from '../../cards/Cards'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import { Mythology } from '../helpers/Mythology'
import { Memory } from '../Memory'

/** With 2 players, whoever goes to the camp also discards a card of the tavern */
export class CampDiscardRules extends EffectRule {
  getPlayerMoves(): MaterialMove[] {
    const mythology = new Mythology(this.game)
    const cards = this.material(MaterialType.Card)
      .location(LocationType.Tavern)
      .locationId(this.remind(Memory.Tavern))
      .index((index) => !mythology.isReservedByAnother(index, this.player))
    return [
      ...cards.id((id: CardId) => isMythology(id.front!)).deleteItems(),
      ...cards.id((id: CardId) => !isMythology(id.front!)).moveItems({ type: LocationType.Discard, id: MaterialType.Card })
    ]
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    return isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.Card)(move) ? this.end : []
  }
}
