import { isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import { Mythology } from '../helpers/Mythology'
import PlayerTurn from '../helpers/PlayerTurn'
import { TavernRecruitment } from '../helpers/TavernRecruitment'
import { Memory } from '../Memory'

export const FRIGG_CARDS = 3

/** A card of the tavern went under the deck: the player keeps one of the next three. The two others go under the deck, in an order that changes nothing: they come back in the same tavern */
export class FriggRules extends EffectRule {
  onRuleStart(): MaterialMove[] {
    return this.material(MaterialType.Card)
      .location(this.deck)
      .sort((card) => -card.location.x!)
      .limit(FRIGG_CARDS)
      .moveItems({ type: LocationType.Hand, player: this.player })
  }

  getPlayerMoves(): MaterialMove[] {
    const recruitment = new TavernRecruitment(this.game, this.player)
    return this.cards.getIndexes().flatMap((index) => recruitment.getMoves(this.cards.index(index)))
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type === LocationType.Hand || move.location.type === this.deck) return []
    const recruitment = new TavernRecruitment(this.game, this.player).afterMove(move)
    // The card Loki reserved for this player is free again, like after any choice
    const reservation = new Mythology(this.game).getReservation(this.remind(Memory.Tavern)).player(this.player).deleteItems()
    return [...this.cards.moveItems({ type: this.deck, x: 0 }), ...reservation, ...recruitment, ...new PlayerTurn(this.game, this.player).pendingMoves]
  }

  get cards() {
    return this.material(MaterialType.Card).location(LocationType.Hand).player(this.player)
  }

  get deck() {
    return this.remind(Memory.Age) === 1 ? LocationType.Age1Deck : LocationType.Age2Deck
  }
}
