import { Material, MaterialGame, MaterialMove, MaterialRulesPart, MoveItem } from '@gamepark/rules-api'
import { CardId, Cards, isSimpleDwarf } from '../../cards/Cards'
import { DwarfDescription, getTypes } from '../../cards/DwarfDescription'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { Mythology } from './Mythology'
import PlayerTurn from './PlayerTurn'

/** A card recruited from a tavern joins the army, or lies under the giant who was waiting for it */
export class TavernRecruitment extends MaterialRulesPart {
  constructor(
    game: MaterialGame,
    readonly player: PlayerId
  ) {
    super(game)
  }

  getMoves(card: Material): MaterialMove[] {
    const mythology = new Mythology(this.game)
    if (mythology.isReservedByAnother(card.getIndex(), this.player)) return []
    const front = card.getItem<CardId>()!.id.front!
    const moves: MaterialMove[] = new PlayerTurn(this.game, this.player).getCardLocations(front).map((location) => card.moveItem(location))
    if (isSimpleDwarf(front)) {
      const giant = mythology.getGiant(this.player, getTypes(Cards[front] as DwarfDescription)[0])
      if (giant !== undefined) moves.push(card.moveItem({ type: LocationType.Captured, parent: giant, player: this.player }))
    }
    return moves
  }

  /** Queues the effects of the card. A giant only waits for one card: his token leaves, whatever the choice */
  afterMove(move: MoveItem): MaterialMove[] {
    const turn = new PlayerTurn(this.game, this.player)
    const front = this.material(MaterialType.Card).getItem<CardId>(move.itemIndex).id.front!
    if (move.location.type === LocationType.Captured) {
      const giant = move.location.parent!
      turn.queue(...turn.getCaptureEffects(this.material(MaterialType.Card).getItem<CardId>(giant).id.front!))
      return this.material(MaterialType.CaptureToken).parent(giant).deleteItems()
    }
    turn.queueEffects(move)
    if (!isSimpleDwarf(front) || move.location.type !== LocationType.Army) return []
    const giant = new Mythology(this.game).getGiant(this.player, move.location.id)
    return giant === undefined ? [] : this.material(MaterialType.CaptureToken).parent(giant).deleteItems()
  }
}
