import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card, CardId } from '../cards/Cards'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { orderBy } from 'es-toolkit/compat'
import { ArmyDiscard } from './helpers/ArmyDiscard'
import { Camp } from './helpers/Camp'
import { TroopEvaluation } from './helpers/TroopEvaluation'
import { Memory, PreviousRule } from './Memory'
import { RuleId } from './RuleId'

export class EndOfAgeRules extends MaterialRulesPart {
  onRuleStart(): MaterialMove[] {
    if (this.previousRule?.id === this.game.rule!.id) {
      this.forget(Memory.PreviousRule)
    }

    const enrollment = this.startEnrollment
    if (enrollment.length) return enrollment

    const startYlud = this.startYlud
    if (startYlud.length) {
      return startYlud
    }

    if (this.age === 2) {
      const thrud = this.moveThrudInCommandZone
      const moves = []
      if (thrud.length) {
        moves.push(...thrud)
      }

      const brisingamens = this.startBrisingamens
      if (brisingamens.length) return [...moves, ...brisingamens]

      moves.push(
        ...this.material(MaterialType.Coin)
          .location((location) => (location.type === LocationType.Hand || location.type === LocationType.PlayerBoard) && !location.rotation)
          .rotateItems(true)
      )
      moves.push(this.endGame())
      return moves
    }

    return new TroopEvaluation(this.game).startEvaluation
  }

  get age() {
    return this.remind(Memory.Age)
  }

  /** Whoever has the most mercenaries begins, then the gems decide */
  get startEnrollment(): MaterialMove[] {
    const camp = new Camp(this.game)
    if (!camp.isPlayed) return []
    const players = this.game.players.filter((player) => camp.getMercenaries(player).length > 0)
    if (!players.length) return []
    const order = orderBy(players, [(player) => camp.getMercenaries(player).length, (player) => this.material(MaterialType.Gem).player(player).getItem()!.id], ['desc', 'desc'])
    this.memorize(Memory.Enrollment, order)
    return [this.startPlayerTurn(order.length > 1 ? RuleId.EnrollmentOrder : RuleId.Enrollment, order[0])]
  }

  get startBrisingamens(): MaterialMove[] {
    if (!this.remind(Memory.Thingvellir) || this.remind(Memory.BrisingamensPlayed)) return []
    this.memorize(Memory.BrisingamensPlayed, true)
    const camp = new Camp(this.game)
    const player = this.game.players.find((player) => camp.hasCard(player, Card.Brisingamens))
    if (player === undefined || !new ArmyDiscard(this.game, player).cards.length) return []
    return [this.startPlayerTurn(RuleId.Brisingamens, player)]
  }

  get startYlud() {
    if (this.remind(Memory.YludPlayed)) return []
    const ylud = this.material(MaterialType.Card)
      .id((id: CardId) => id.front === Card.Ylud)
      .player((player) => player !== undefined)
      .getItem()

    if (!ylud) return []
    return [this.startPlayerTurn(RuleId.Ylud, ylud.location.player!)]
  }

  get moveThrudInCommandZone() {
    const thrud = this.material(MaterialType.Card)
      .id((id: CardId) => id.front === Card.Thrud)
      .player((player) => player !== undefined)

    if (!thrud.length || thrud.location(LocationType.CommandZone).length) return []
    return thrud.moveItems((item) => ({ type: LocationType.CommandZone, player: item.location.player }))
  }

  get previousRule() {
    return this.remind<PreviousRule>(Memory.PreviousRule)
  }
}
