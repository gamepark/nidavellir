import { CardId, isHero } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { CommandZoneDescription } from './CommandZoneDescription'
import { getPanelPlace, getSpreadPlace, growReadable, PlacedLocator } from './PlacedLocator'
import { center, getArmyCardPlace, getColumnRect, getShownPlayer, isArmyFolded, isCommandZoneWide, isShown } from './TableLayout'

/** The last column: the neutral heroes, then the distinctions. The cards of the expansions come after them, or beside them on a wide screen */
export class CommandZoneLocator extends PlacedLocator {
  locationDescription = new CommandZoneDescription()

  getLocations(context: MaterialContext) {
    return [{ type: LocationType.CommandZone, player: getShownPlayer(context) }]
  }

  getLocationCoordinates(_location: Location, context: MaterialContext) {
    return { ...center(getColumnRect(DwarfType.Neutral, context)), z: 0.1 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const { player } = item.location
    if (!isShown(player, context)) return getPanelPlace(player!, context)
    // The cards are found by their position in the zone: a token on a card asks for the place of its card, with its own index
    const { x: position = 0 } = item.location
    const heroes = this.getPositions(item.location, context, isBaseCard)
    const others = this.getPositions(item.location, context, (id) => !isBaseCard(id))
    const distinctions = this.count(MaterialType.Distinction, item.location, context)
    const isWide = isCommandZoneWide(context)
    const isCard = context.type === MaterialType.Card
    const isOther = isCard && others.includes(position)
    const before = isOther ? (isWide ? 0 : heroes.length + distinctions) : isCard ? 0 : heroes.length
    const index = before + (isCard ? (isOther ? others : heroes).indexOf(position) : position)
    const count = isWide ? (isOther ? others.length : heroes.length + distinctions) : heroes.length + distinctions + others.length
    const { x, y, width } = getArmyCardPlace(DwarfType.Neutral, index, count, context, isOther && isWide ? 1 : 0)
    return { x, y, z: 1 + index * 0.05, scale: width / cardDescription.width }
  }

  /** The heroes and the distinctions cover each other */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    const spread = getSpreadPlace(item, context)
    return growReadable(spread ?? this.getPlace(item, context), cardDescription, !!spread)
  }

  hide(item: MaterialItem, context: ItemContext) {
    if (getSpreadPlace(item, context)) return false
    return isArmyFolded(context) || !isShown(item.location.player, context)
  }

  getPositionDependencies(location: Location, context: ItemContext) {
    return [
      super.getPositionDependencies(location, context),
      this.count(MaterialType.Card, location, context),
      this.count(MaterialType.Distinction, location, context)
    ]
  }

  private getPositions({ player }: Location, { rules }: MaterialContext, filter: (id: CardId) => boolean): number[] {
    return rules
      .material(MaterialType.Card)
      .location(LocationType.CommandZone)
      .player(player)
      .id(filter)
      .sort((card) => card.location.x!)
      .getItems()
      .map((card) => card.location.x!)
  }

  private count(type: MaterialType, { player }: Location, { rules }: MaterialContext) {
    return rules.material(type).location(LocationType.CommandZone).player(player).length
  }
}

const isBaseCard = ({ front }: CardId) => front === undefined || isHero(front)

export const commandZoneLocator = new CommandZoneLocator()
