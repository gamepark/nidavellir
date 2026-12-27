import { isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { CardId } from '../../cards/Cards'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { EffectRule } from '../effect/EffectRule'
import { Mythology } from '../helpers/Mythology'
import PlayerTurn from '../helpers/PlayerTurn'

const DRAWN = 5
const KEPT = 2

/** Skymir draws 5 mythology cards, and 2 of them stay. Their effects wait until both are chosen */
export class SkymirRules extends EffectRule {
  onRuleStart(): MaterialMove[] {
    return new Mythology(this.game).deck
      .sort((card) => -card.location.x!)
      .limit(DRAWN)
      .moveItems({ type: LocationType.Hand, player: this.player })
  }

  getPlayerMoves(): MaterialMove[] {
    const turn = new PlayerTurn(this.game, this.player)
    return this.cards.getIndexes().flatMap((index) => {
      const card = this.cards.index(index)
      return turn.getCardLocations(card.getItem<CardId>()!.id.front!).map((location) => card.moveItem(location))
    })
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type === LocationType.Hand || move.location.type === LocationType.MythologyDeck) return []
    const turn = new PlayerTurn(this.game, this.player)
    turn.queueEffects(move)
    // At least the last 3 cards of the deck are not chosen
    if (this.cards.length > DRAWN - KEPT) return []
    return [...this.cards.moveItems({ type: LocationType.MythologyDeck, x: 0 }), ...turn.pendingMoves]
  }

  get cards() {
    return this.material(MaterialType.Card).location(LocationType.Hand).player(this.player)
  }
}
