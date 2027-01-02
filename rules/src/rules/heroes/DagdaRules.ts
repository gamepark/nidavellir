import { isDeleteItemType, isMoveItemType, ItemMove, RuleMove } from '@gamepark/rules-api'
import { Card, CardId } from '../../cards/Cards'
import { dwarfTypes } from '../../cards/DwarfDescription'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { DwarfType } from '../../cards/DwarfType'
import { EffectRule } from '../effect/EffectRule'
import { ArmyDiscard } from '../helpers/ArmyDiscard'
import { Mythology } from '../helpers/Mythology'
import PlayerTurn from '../helpers/PlayerTurn'
import { Dagda, Memory } from '../Memory'

export class DagdaRules extends EffectRule {
  onRuleStart() {
    // Durathor spares one of the two cards
    if (this.hasExpansion) this.memorize(Memory.DiscardCount, new Mythology(this.game).getCard(this.player, Card.Durathor).length ? 1 : 2)
    return []
  }

  getPlayerMoves() {
    if (this.hasExpansion) return this.expansionMoves
    const army = this.army
    const dagda = this.material(MaterialType.Card)
      .id((id: CardId) => id.front === Card.Dagda)
      .getItem()!

    return dwarfTypes
      .filter((type) => this.lastDiscardColumn?.type !== type && dagda.location.id !== type)
      .flatMap((type) =>
        army
          .location((location) => location.id === type)
          .maxBy((item) => item.location.x!)
          .moveItems({ type: LocationType.Discard, id: MaterialType.Card })
      )
  }

  beforeItemMove(move: ItemMove) {
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.Discard) return []
    const movedItem = this.material(MaterialType.Card).index(move.itemIndex).getItem()!

    if (!this.lastDiscardColumn) this.memorize<Dagda>(Memory.Dagda, { index: move.itemIndex, type: movedItem.location.id })
    return []
  }

  afterItemMove(move: ItemMove) {
    if (isDeleteItemType(MaterialType.PowerToken)(move)) return this.countDiscard()
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.Discard) return []
    if (this.hasExpansion) return this.countDiscard()

    const lastColumn = this.lastDiscardColumn
    if (lastColumn && lastColumn.index !== move.itemIndex) {
      return this.end
    }
    return []
  }

  get hasExpansion() {
    return new PlayerTurn(this.game, this.player).hasExpansion
  }

  get expansionMoves() {
    const discarded = this.lastDiscardColumn ? [this.lastDiscardColumn.type] : []
    return new ArmyDiscard(this.game, this.player).getColumnMoves(DwarfType.Hunter, ...discarded)
  }

  countDiscard() {
    const count = this.memorize<number>(Memory.DiscardCount, (count) => count - 1)
    return count > 0 && this.expansionMoves.length > 0 ? [] : this.end
  }

  get army() {
    return this.material(MaterialType.Card).location(LocationType.Army).player(this.player)
  }

  get lastDiscardColumn() {
    return this.remind<Dagda>(Memory.Dagda)
  }

  onRuleEnd(move: RuleMove) {
    this.forget(Memory.Dagda)
    this.forget(Memory.DiscardCount)
    return super.onRuleEnd(move)
  }
}
