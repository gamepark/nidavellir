import { CompetitiveScore, ItemMove, MaterialGame, MaterialMove, PlayMoveContext, SecretMaterialRules, TimeLimit } from '@gamepark/rules-api'
import { hidingStrategies } from './configuration/HidingStrategies'
import { locationsStrategies } from './configuration/LocationStrategies'
import { rules } from './configuration/RuleDefinitions'
import { LocationType } from './material/LocationType'
import { MaterialType } from './material/MaterialType'
import { PlayerId } from './player/Player'
import { ExpansionEffects } from './rules/helpers/ExpansionEffects'
import { Score } from './rules/helpers/Score'
import { Memory } from './rules/Memory'
import { RuleId } from './rules/RuleId'

export class NidavellirRules
  extends SecretMaterialRules<PlayerId, MaterialType, LocationType>
  implements
    CompetitiveScore<MaterialGame<PlayerId, MaterialType, LocationType>, MaterialMove<PlayerId, MaterialType, LocationType>, PlayerId>,
    TimeLimit<MaterialGame<PlayerId, MaterialType, LocationType>, MaterialMove<PlayerId, MaterialType, LocationType>, PlayerId>
{
  rules = rules
  locationsStrategies = locationsStrategies
  hidingStrategies = hidingStrategies

  protected beforeItemMove(move: ItemMove<PlayerId, MaterialType, LocationType>, context?: PlayMoveContext) {
    const consequences = super.beforeItemMove(move, context)
    if (!this.remind(Memory.Thingvellir) && !this.remind(Memory.Idavoll)) return consequences
    return [...consequences, ...new ExpansionEffects(this.game).getConsequences(move)]
  }

  getScore(playerId: PlayerId) {
    return new Score(this.game, playerId).score
  }

  /** Up to five coins to place at once, for the whole round: longer than a card to choose */
  giveTime(): number {
    return this.game.rule?.id === RuleId.Bids ? 90 : 60
  }
}
