import { LocationType } from '../material/LocationType'
import { MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { MaterialType } from '../material/MaterialType'
import { Camp } from './helpers/Camp'
import { StartOfRound } from './helpers/StartOfRound'
import { getEnteringCards, MIN_DWARVES_PER_TAVERN } from './helpers/Tavern'
import { taverns } from '../material/Tavern'
import { Memory } from './Memory'

class EnterTheDwarvesRules extends MaterialRulesPart {
  onRuleStart(): MaterialMove[] {
    this.memorize<number>(Memory.Round, (round) => round + 1)
    const moves = [...new Camp(this.game).fillMoves, ...this.fillTavern]
    for (const player of this.game.players) {
      const coins = this.material(MaterialType.Coin).player(player)
      moves.push(...coins.location((location) => LocationType.Hand !== location.type).moveItems({ type: LocationType.Hand, player }), coins.shuffle())
    }

    moves.push(...new StartOfRound(this.game).nextMoves)
    return moves
  }

  get fillTavern(): MaterialMove[] {
    if (this.remind(Memory.Idavoll)) return getEnteringCards(this.game).flatMap(({ tavern, cards }) => cards.moveItems({ type: LocationType.Tavern, id: tavern }))
    const cardsByTavern = Math.max(MIN_DWARVES_PER_TAVERN, this.game.players.length)
    const drawnCards = this.material(MaterialType.Card)
      .location((location) => (this.age === 1 ? LocationType.Age1Deck === location.type : LocationType.Age2Deck === location.type))
      .sort((card) => -card.location.x!)
      .limit(cardsByTavern * 3)
      .getIndexes()

    return taverns.flatMap((tavern) =>
      this.material(MaterialType.Card).index(drawnCards.splice(0, cardsByTavern)).moveItems({ type: LocationType.Tavern, id: tavern })
    )
  }

  get age() {
    return this.remind(Memory.Age)
  }
}

export { EnterTheDwarvesRules }
