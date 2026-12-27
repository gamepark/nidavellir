import { isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { CardId } from '../../cards/Cards'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import PlayerTurn from '../helpers/PlayerTurn'

/** Andumia, or twice with Brísingamens: a dwarf of the discard pile joins the army, a royal offering improves a coin and goes back on the pile */
export class PickDiscardRules extends EffectRule {
  getPlayerMoves(): MaterialMove[] {
    const turn = new PlayerTurn(this.game, this.player)
    const cards = turn.pickableDiscard
    return cards.getIndexes().flatMap((index) => {
      const card = cards.index(index)
      return turn.getCardLocations(card.getItem<CardId>()!.id.front!).map((location) => card.moveItem(location))
    })
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move)) return []
    return new PlayerTurn(this.game, this.player).onChooseCard(move)
  }
}
