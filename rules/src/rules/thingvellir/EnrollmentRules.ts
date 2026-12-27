import { CustomMove, isCustomMoveType, isMoveItemType, ItemMove, MaterialMove, PlayerTurnRule } from '@gamepark/rules-api'
import { MaterialType } from '../../material/MaterialType'
import { CustomMoveType } from '../../moves/CustomMoveType'
import { PlayerId } from '../../player/Player'
import { Camp } from '../helpers/Camp'
import PlayerTurn from '../helpers/PlayerTurn'
import { Memory, PreviousRule } from '../Memory'
import { RuleId } from '../RuleId'

/** The player with the most mercenaries enrolls them first, or last */
export class EnrollmentOrderRules extends PlayerTurnRule {
  getPlayerMoves(): MaterialMove[] {
    return [this.customMove(CustomMoveType.EnrollFirst), this.customMove(CustomMoveType.Pass)]
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (isCustomMoveType(CustomMoveType.Pass)(move)) this.memorize<PlayerId[]>(Memory.Enrollment, ([first, ...others]) => [...others, first])
    return [this.startPlayerTurn(RuleId.Enrollment, this.remind<PlayerId[]>(Memory.Enrollment)[0])]
  }
}

/** Each mercenary joins one of its two classes. A line of grades can bring a hero in the meantime */
export class EnrollmentRules extends PlayerTurnRule {
  onRuleStart(): MaterialMove[] {
    if (this.remind<PreviousRule | undefined>(Memory.PreviousRule)?.id === this.game.rule!.id) this.forget(Memory.PreviousRule)
    return this.mercenaries.length ? [] : this.nextPlayerMoves
  }

  getPlayerMoves(): MaterialMove[] {
    return this.mercenaries.getIndexes().flatMap((index) => new Camp(this.game).getEnrollMoves(this.player, index))
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (!isMoveItemType(MaterialType.Card)(move)) return []
    const root = this.game.rule!
    const consequences = new PlayerTurn(this.game, this.player).onChooseCard(move)
    if (!consequences.length) return this.mercenaries.length ? [] : this.nextPlayerMoves
    this.memorize<PreviousRule>(Memory.PreviousRule, root)
    return consequences
  }

  get mercenaries() {
    return new Camp(this.game).getMercenaries(this.player)
  }

  get nextPlayerMoves(): MaterialMove[] {
    const [, ...players] = this.remind<PlayerId[]>(Memory.Enrollment)
    if (!players.length) {
      this.forget(Memory.Enrollment)
      return [this.startRule(RuleId.EndOfAge)]
    }
    this.memorize(Memory.Enrollment, players)
    return [this.startPlayerTurn(RuleId.Enrollment, players[0])]
  }
}
