import { Material, MaterialGame, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card } from '../../cards/Cards'
import { taverns } from '../../material/Tavern'
import { Memory } from '../Memory'
import { RuleId } from '../RuleId'
import { MaterialType } from '../../material/MaterialType'
import { LocationType } from '../../material/LocationType'
import { PlayerBoardSpace } from '../../material/PlayerBoardSpace'
import { Camp } from './Camp'
import { ExpansionEffects } from './ExpansionEffects'
import { Mythology, mythologyTavern } from './Mythology'

export const MIN_DWARVES_PER_TAVERN = 3

/** With Idavoll, the mythology cards enter one of the taverns during the first rounds, and the dwarves the others */
export const getEnteringCards = (game: MaterialGame): { tavern: number; cards: Material }[] => {
  const mythology = new Mythology(game)
  const tavern = new Tavern(game)
  const count = Math.max(MIN_DWARVES_PER_TAVERN, game.players.length)
  const drawTop = (deck: Material, skipped: number) => {
    const indexes = deck.sort((card) => -card.location.x!).getIndexes()
    return deck.index(indexes.slice(skipped, skipped + count))
  }
  let dwarves = 0
  return taverns.map((id) => {
    if (id === mythologyTavern && mythology.isEntering) return { tavern: id, cards: drawTop(mythology.deck, 0) }
    return { tavern: id, cards: drawTop(tavern.ageDeck, count * dwarves++) }
  })
}

export class Tavern extends MaterialRulesPart {
  get end(): MaterialMove[] {
    this.game.players.forEach((p) => this.forget(Memory.DiscardedCoin, p))
    return [...this.expansionMoves, ...this.nextMoves]
  }

  /** What only lasted for this tavern */
  get expansionMoves(): MaterialMove[] {
    if (!this.hasExpansion) return []
    this.forget(Memory.CampVisited)
    const moves: MaterialMove[] = new Mythology(this.game).isPlayed ? new Mythology(this.game).getReservation(this.tavern).deleteItems() : []
    const camp = new Camp(this.game)
    const effects = new ExpansionEffects(this.game)
    for (const player of this.game.players) {
      if (camp.isPlayed && camp.hasCard(player, Card.Jarnglofi)) moves.push(...effects.getExchangeCoinMoves(player))
    }
    return moves
  }

  get nextMoves(): MaterialMove[] {
    if (this.isEndOfAge) {
      return [this.startRule(RuleId.EndOfAge)]
    }

    if (this.tavern < PlayerBoardSpace.ShiningHorse) {
      return [this.startRule(RuleId.BidRevelation)]
    }
    return [this.startRule(RuleId.EnterDwarves)]
  }

  get isEndOfAge() {
    if (this.hasExpansion) return this.tavern === PlayerBoardSpace.ShiningHorse && this.isLastRoundOfAge
    const playerCount = this.game.players.length
    const cardInTaverns = this.material(MaterialType.Card).location(LocationType.Tavern)
    const round = this.round
    if (playerCount <= 3) {
      if (playerCount === 3) {
        return cardInTaverns.length === 0 && (this.age === 1 ? round === 4 : round === 8)
      } else {
        return cardInTaverns.length <= 1 && (this.age === 1 ? round === 4 : round === 8)
      }
    }

    return cardInTaverns.length === 0 && (this.age === 1 ? round === 3 : round === 6)
  }

  get hasExpansion() {
    return !!this.remind(Memory.Thingvellir) || !!this.remind(Memory.Idavoll)
  }

  /** With Idavoll, the first age lasts one more round */
  get isLastRoundOfAge() {
    const rounds = this.game.players.length <= 3 ? 4 : 3
    const more = this.remind(Memory.Idavoll) ? 1 : 0
    return this.round === (this.age === 1 ? rounds : 2 * rounds) + more
  }

  get ageDeck() {
    return this.material(MaterialType.Card).location(this.age === 1 ? LocationType.Age1Deck : LocationType.Age2Deck)
  }

  get age() {
    return this.remind(Memory.Age)
  }

  get round() {
    return this.remind(Memory.Round)
  }

  get tavern() {
    return this.remind(Memory.Tavern)
  }
}
