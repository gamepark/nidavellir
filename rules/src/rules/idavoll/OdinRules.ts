import { CustomMove, isCustomMoveType, isMoveItemType, ItemMove, MaterialMove } from '@gamepark/rules-api'
import { Card, CardId } from '../../cards/Cards'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { CustomMoveType } from '../../moves/CustomMoveType'
import { EffectRule } from '../effect/EffectRule'
import { Mythology } from '../helpers/Mythology'
import PlayerTurn, { getNeutralHeroes } from '../helpers/PlayerTurn'
import { Memory, PreviousRule } from '../Memory'
import { RuleId } from '../RuleId'

/** At the end of the turn, Odin can take a neutral hero back and give another one, whose effect applies */
export class OdinRules extends EffectRule {
  onRuleStart(): MaterialMove[] {
    if (this.remind<PreviousRule | undefined>(Memory.PreviousRule)?.id !== RuleId.Odin) return []
    // The effects of the new hero are over
    this.forget(Memory.PreviousRule)
    return this.playerTurn.endOfTurnMoves
  }

  getPlayerMoves(): MaterialMove[] {
    const cards = this.material(MaterialType.Card)
    const given = getNeutralHeroes(cards.player(this.player)).getIndexes()
    const taken = getNeutralHeroes(cards.location(LocationType.HeroesDeck)).getIndexes()
    return [this.customMove(CustomMoveType.Pass), ...given.flatMap((hero) => taken.map((other) => this.customMove(CustomMoveType.SwapHeroes, [hero, other])))]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (isCustomMoveType(CustomMoveType.Pass)(move)) return this.playerTurn.endOfTurnMoves
    if (!isCustomMoveType(CustomMoveType.SwapHeroes)(move)) return []
    const [given, taken]: number[] = move.data
    const cards = this.material(MaterialType.Card)
    if (cards.getItem<CardId>(given).id.front === Card.Zolkur) this.forget(Memory.Zolkur, this.player)
    this.memorize<PreviousRule>(Memory.PreviousRule, this.game.rule!)
    return [
      ...new Mythology(this.game).getPower(this.player, Card.Odin).deleteItems(),
      cards.index(given).moveItem({ type: LocationType.HeroesDeck }),
      cards.index(taken).moveItem({ type: LocationType.CommandZone, player: this.player })
    ]
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type !== LocationType.CommandZone) return []
    const turn = this.playerTurn
    // Thrud never stays in the command zone during the game
    if (this.material(MaterialType.Card).getItem<CardId>(move.itemIndex).id.front === Card.Thrud) turn.queue({ id: RuleId.Thrud })
    else turn.queueEffects(move)
    const consequences = turn.pendingMoves
    if (consequences.length) return consequences
    this.forget(Memory.PreviousRule)
    return turn.endOfTurnMoves
  }

  get playerTurn() {
    return new PlayerTurn(this.game, this.player)
  }
}
