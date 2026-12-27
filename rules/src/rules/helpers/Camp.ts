import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { isArtefact, isMercenary, Card, CardId, Cards } from '../../cards/Cards'
import { DwarfDescription, getTypes } from '../../cards/DwarfDescription'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { Memory, PreviousRule } from '../Memory'
import { RuleId } from '../RuleId'
import { TurnOrder } from './TurnOrder'

export const CAMP_SIZE = 5

/** Thingvellir: the camp, where the first player of a tavern can go instead */
export class Camp extends MaterialRulesPart {
  get isPlayed() {
    return !!this.remind(Memory.Thingvellir)
  }

  get cards() {
    return this.material(MaterialType.Card).location(LocationType.Camp)
  }

  getDeck(age: number) {
    return this.material(MaterialType.Card).location(LocationType.CampDeck).locationId(age)
  }

  /** At the beginning of each round, the camp is filled up to 5 cards */
  get fillMoves(): MaterialMove[] {
    if (!this.isPlayed) return []
    const missing = CAMP_SIZE - this.cards.length
    if (missing <= 0) return []
    return this.getDeck(this.remind(Memory.Age))
      .sort((card) => -card.location.x!)
      .limit(missing)
      .moveItems({ type: LocationType.Camp })
  }

  /** At the end of the first age, what is left of it leaves the game */
  get cleanMoves(): MaterialMove[] {
    if (!this.isPlayed) return []
    return [...this.cards.deleteItems(), ...this.getDeck(1).deleteItems()]
  }

  /** The highest bid, or the owner of Fafnir Báleygr when the highest bid did not */
  canVisit(player: PlayerId) {
    if (!this.isPlayed || this.remind(Memory.CampVisited) || !this.cards.length) return false
    return this.isFirst(player) || this.hasCard(player, Card.FafnirBaleygr)
  }

  isFirst(player: PlayerId) {
    return new TurnOrder(this.game).turnOrder[0] === player
  }

  hasCard(player: PlayerId, card: Card) {
    return this.material(MaterialType.Card).player(player).id((id: CardId) => id.front === card).length > 0
  }

  getMercenaries(player: PlayerId) {
    return this.material(MaterialType.Card)
      .location(LocationType.CommandZone)
      .player(player)
      .id((id: CardId) => isMercenary(id.front!))
  }

  getTakeMoves(player: PlayerId): MaterialMove[] {
    return this.cards.getIndexes().flatMap((index) => {
      const card = this.cards.index(index)
      const front = card.getItem<CardId>()!.id.front!
      if (isMercenary(front) && this.isEnrolling) return this.getEnrollMoves(player, index)
      if (isArtefact(front) && front !== Card.Vegvisir) return [card.moveItem({ type: LocationType.CommandZone, player })]
      if (isMercenary(front)) return [card.moveItem({ type: LocationType.CommandZone, player })]
      return this.getEnrollMoves(player, index)
    })
  }

  /** The two classes of a mercenary, or the class of Vegvisir */
  getEnrollMoves(player: PlayerId, index: number): MaterialMove[] {
    const card = this.material(MaterialType.Card).index(index)
    const types = getTypes(Cards[card.getItem<CardId>()!.id.front!] as DwarfDescription)
    return types.map((type) => card.moveItem({ type: LocationType.Army, id: type, player }))
  }

  /** From the enrollment to Ylud: a mercenary that comes now joins the army at once */
  get isEnrolling() {
    const root = this.remind<PreviousRule | undefined>(Memory.PreviousRule)?.id
    return root === RuleId.Enrollment || root === RuleId.EndOfAge
  }
}
