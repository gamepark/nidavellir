import { Material, MaterialGame, MaterialMove, MaterialRulesPart } from '@gamepark/rules-api'
import { Card, CardId, isHero } from '../../cards/Cards'
import { DwarfType, dwarfTypes } from '../../cards/DwarfType'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { Mythology } from './Mythology'

/** What a player can discard from their army when there is an expansion: anything but a hero. Thor can block one discard */
export class ArmyDiscard extends MaterialRulesPart {
  constructor(
    game: MaterialGame,
    readonly player: PlayerId
  ) {
    super(game)
  }

  get cards(): Material {
    return this.material(MaterialType.Card)
      .location(LocationType.Army)
      .player(this.player)
      .id((id: CardId) => !isHero(id.front!))
  }

  get warriors() {
    return this.cards.locationId(DwarfType.Warrior)
  }

  /** The last card of each class, but these ones */
  getColumns(...excluded: DwarfType[]): Material[] {
    return dwarfTypes
      .filter((type) => !excluded.includes(type))
      .map((type) => this.cards.locationId(type).maxBy((item) => item.location.x!))
      .filter((card) => card.length > 0)
  }

  discard(cards: Material): MaterialMove[] {
    return cards.moveItems({ type: LocationType.Discard, id: MaterialType.Card })
  }

  get thorMoves(): MaterialMove[] {
    const mythology = new Mythology(this.game)
    return mythology.hasPower(this.player, Card.Thor) ? mythology.getPower(this.player, Card.Thor).deleteItems() : []
  }

  getColumnMoves(...excluded: DwarfType[]): MaterialMove[] {
    return [...this.getColumns(...excluded).flatMap((card) => this.discard(card)), ...this.thorMoves]
  }
}
