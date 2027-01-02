import { CustomMove, isCustomMoveType, isMoveItemType, ItemMove, MaterialMove, PlayerTurnRule } from '@gamepark/rules-api'
import { Card } from '../../cards/Cards'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { CustomMoveType } from '../../moves/CustomMoveType'
import { Mythology } from '../helpers/Mythology'
import { StartOfRound } from '../helpers/StartOfRound'

/** Before the bids, Loki can reserve a card of a tavern with his token */
export class LokiRules extends PlayerTurnRule {
  getPlayerMoves(): MaterialMove[] {
    const token = new Mythology(this.game).getPower(this.player, Card.Loki)
    const cards = this.material(MaterialType.Card).location(LocationType.Tavern).getIndexes()
    return [this.customMove(CustomMoveType.Pass), ...cards.flatMap((parent) => token.moveItems({ type: LocationType.OnCard, parent, player: this.player }))]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    return isCustomMoveType(CustomMoveType.Pass)(move) ? new StartOfRound(this.game).nextMoves : []
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    return isMoveItemType(MaterialType.PowerToken)(move) ? new StartOfRound(this.game).nextMoves : []
  }
}

/** Then Freya can swap two cards of two taverns. Loki has priority: the card he reserved stays where it is */
export class FreyaRules extends PlayerTurnRule {
  getPlayerMoves(): MaterialMove[] {
    const mythology = new Mythology(this.game)
    const cards = this.material(MaterialType.Card)
      .location(LocationType.Tavern)
      .index((index) => !mythology.reservation.parent(index).length)
    const indexes = cards.getIndexes()
    const moves = indexes.flatMap((first, i) =>
      indexes
        .slice(i + 1)
        .filter((second) => cards.getItem(first).location.id !== cards.getItem(second).location.id)
        .map((second) => this.customMove(CustomMoveType.SwapCards, [first, second]))
    )
    return [this.customMove(CustomMoveType.Pass), ...moves]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (isCustomMoveType(CustomMoveType.Pass)(move)) return new StartOfRound(this.game).nextMoves
    if (!isCustomMoveType(CustomMoveType.SwapCards)(move)) return []
    const [first, second]: number[] = move.data
    const cards = this.material(MaterialType.Card)
    return [
      cards.index(first).moveItem({ ...cards.getItem(second).location }),
      cards.index(second).moveItem({ ...cards.getItem(first).location }),
      ...new Mythology(this.game).getPower(this.player, Card.Freya).deleteItems(),
      ...new StartOfRound(this.game).nextMoves
    ]
  }
}
