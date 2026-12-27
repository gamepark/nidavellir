import { isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { Card, CardId } from '../../cards/Cards'
import { dwarfTypes } from '../../cards/DwarfType'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import PlayerTurn from '../helpers/PlayerTurn'
import { Memory } from '../Memory'

/** The doubles of Olwyn, in two different classes, or Gullinbursti, in any class */
export class PlaceSpecialCardRules extends EffectRule {
  getPlayerMoves(): MaterialMove[] {
    const front = this.remind<Card>(Memory.SpecialCard)
    const card = new PlayerTurn(this.game, this.player).getReserve(front).limit(1)
    const placed = this.material(MaterialType.Card)
      .location(LocationType.Army)
      .player(this.player)
      .id((id: CardId) => id.front === front)
    return dwarfTypes
      .filter((type) => !placed.locationId(type).length)
      .flatMap((type) => card.moveItems({ type: LocationType.Army, id: type, player: this.player }))
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move)) return []
    return new PlayerTurn(this.game, this.player).onChooseCard(move)
  }
}
