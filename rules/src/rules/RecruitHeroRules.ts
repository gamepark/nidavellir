import { isMoveItemType, ItemMove, MaterialItem, RuleMove } from '@gamepark/rules-api'
import { Card, CardId, Cards, isHero } from '../cards/Cards'
import { getTypes } from '../cards/DwarfDescription'
import { DwarfType } from '../cards/DwarfType'
import { HeroDescription } from '../cards/HeroDescription'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { EffectRule } from './effect/EffectRule'
import Army from './helpers/Army'
import { ArmyDiscard } from './helpers/ArmyDiscard'
import PlayerTurn from './helpers/PlayerTurn'
import { Memory } from './Memory'

class RecruitHeroRules extends EffectRule {
  onRuleStart(_move: RuleMove) {
    const playerTurn = new PlayerTurn(this.game, this.player)
    return playerTurn.hasExpansion ? [] : playerTurn.goToEffect
  }

  getPlayerMoves() {
    const playerTurn = new PlayerTurn(this.game, this.player)

    const heroes = this.material(MaterialType.Card)
      .location(LocationType.HeroesDeck)
      .filter((item) => this.canBeRecruited(item))

    const moves = []
    for (const hero of heroes.getIndexes()) {
      const locations = playerTurn.getCardLocations(heroes.getItem<CardId>(hero).id.front!)
      moves.push(...locations.map((location) => heroes.index(hero).moveItem(location)))
    }

    return moves
  }

  beforeItemMove(move: ItemMove) {
    if (!isMoveItemType(MaterialType.Card)(move) || new PlayerTurn(this.game, this.player).hasExpansion) return []

    const movedItem = this.material(MaterialType.Card).getItem<CardId>(move.itemIndex)
    if (isHero(movedItem.id.front!) && movedItem.location.type !== LocationType.Army) {
      const recruitements = this.remind(Memory.Recruitments)
      if (recruitements === 1) {
        this.forget(Memory.Recruitments)
      } else {
        this.memorize(Memory.Recruitments, recruitements - 1)
      }
    }

    return []
  }

  canBeRecruited(item: MaterialItem): boolean {
    const id = (item.id as CardId).front!
    // The effect of the card must be possible. In the base game, there is always a line of grades to discard from
    const discard = new ArmyDiscard(this.game, this.player)
    if (new PlayerTurn(this.game, this.player).hasExpansion) {
      if (id === Card.Bonfur && !discard.getColumns(DwarfType.Blacksmith).length) return false
      if (id === Card.Dagda && discard.getColumns(DwarfType.Hunter).length < 2) return false
    }
    const description = Cards[id] as HeroDescription
    if (!description.minGrades) return true

    const army = new Army(this.game, this.player)
    return getTypes(description).every((type) => army.countGradesOfType(type, true) >= description.minGrades!)
  }

  afterItemMove(move: ItemMove) {
    if (!isMoveItemType(MaterialType.Card)(move)) return []

    return new PlayerTurn(this.game, this.player).onChooseCard(move)
  }
}

export { RecruitHeroRules }
