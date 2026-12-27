import { isDeleteItemType, isMoveItemType, ItemMove, MaterialMove, SimultaneousRule } from '@gamepark/rules-api'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { ArmyDiscard } from '../helpers/ArmyDiscard'
import PlayerTurn from '../helpers/PlayerTurn'
import { Memory } from '../Memory'
import { RuleId } from '../RuleId'
import { EffectRule } from '../effect/EffectRule'

/** Höfud: every other player discards a warrior of their choice */
export class HofudRules extends EffectRule {
  onRuleStart(): MaterialMove[] {
    this.memorize(Memory.EffectPlayer, this.player)
    const players = this.game.players.filter((player) => player !== this.player && new ArmyDiscard(this.game, player).warriors.length > 0)
    return [this.startSimultaneousRule(RuleId.HofudDiscard, players)]
  }
}

export class HofudDiscardRules extends SimultaneousRule<PlayerId, MaterialType, LocationType> {
  getActivePlayerLegalMoves(player: PlayerId): MaterialMove[] {
    const army = new ArmyDiscard(this.game, player)
    return [...army.discard(army.warriors), ...army.thorMoves]
  }

  /** Before the move: the card, or the token of Thor, still tells whose it is */
  beforeItemMove(move: ItemMove): MaterialMove[] {
    if (isMoveItemType(MaterialType.Card)(move) || isDeleteItemType(MaterialType.PowerToken)(move)) {
      const player: PlayerId = this.material(move.itemType).getItem(move.itemIndex).location.player!
      return [this.endPlayerTurn(player)]
    }
    return []
  }

  getMovesAfterPlayersDone(): MaterialMove[] {
    const player = this.remind<PlayerId>(Memory.EffectPlayer)
    this.forget(Memory.EffectPlayer)
    return new PlayerTurn(this.game, player).pendingMoves
  }
}
