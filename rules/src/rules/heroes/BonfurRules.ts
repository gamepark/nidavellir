import { isDeleteItemType, isMoveItemType, ItemMove } from '@gamepark/rules-api'
import { Card, CardId } from '../../cards/Cards'
import { dwarfTypes } from '../../cards/DwarfDescription'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { DwarfType } from '../../cards/DwarfType'
import { EffectRule } from '../effect/EffectRule'
import { ArmyDiscard } from '../helpers/ArmyDiscard'
import PlayerTurn from '../helpers/PlayerTurn'

export class BonfurRules extends EffectRule {
  getPlayerMoves() {
    if (new PlayerTurn(this.game, this.player).hasExpansion) return new ArmyDiscard(this.game, this.player).getColumnMoves(DwarfType.Blacksmith)
    const army = this.army
    const bonfur = this.material(MaterialType.Card)
      .id((id: CardId) => id.front === Card.Bonfur)
      .getItem()!

    return dwarfTypes
      .filter((type) => bonfur.location.id !== type)
      .flatMap((type) =>
        army
          .location((location) => location.id === type)
          .maxBy((item) => item.location.x!)
          .moveItems({ type: LocationType.Discard, id: MaterialType.Card })
      )
  }

  afterItemMove(move: ItemMove) {
    if (isDeleteItemType(MaterialType.PowerToken)(move)) return this.end
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.Discard) return []

    return this.end
  }

  get army() {
    return this.material(MaterialType.Card).location(LocationType.Army).player(this.player)
  }
}
