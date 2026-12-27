import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { CommandZoneDescription } from './CommandZoneDescription'
import { getPanelPlace, PlacedLocator } from './PlacedLocator'
import { center, getArmyCardPlace, getColumnRect, getShownPlayer, isArmyFolded, isShown } from './TableLayout'

/** The last column: the neutral heroes, then the distinctions */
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
    const heroes = this.count(MaterialType.Card, item.location, context)
    const index = (item.location.x ?? 0) + (context.type === MaterialType.Card ? 0 : heroes)
    const count = heroes + this.count(MaterialType.Distinction, item.location, context)
    const { x, y, width } = getArmyCardPlace(DwarfType.Neutral, index, count, context)
    return { x, y, z: 1 + index * 0.05, scale: width / cardDescription.width }
  }

  /** The heroes and the distinctions cover each other */
  getHoverTransform() {
    return ['translate3d(0, -20%, 10em)', 'scale(1.4)']
  }

  hide(item: MaterialItem, context: ItemContext) {
    return isArmyFolded(context) || !isShown(item.location.player, context)
  }

  getPositionDependencies(location: Location, context: ItemContext) {
    return [
      super.getPositionDependencies(location, context),
      this.count(MaterialType.Card, location, context),
      this.count(MaterialType.Distinction, location, context)
    ]
  }

  private count(type: MaterialType, { player }: Location, { rules }: MaterialContext) {
    return rules.material(type).location(LocationType.CommandZone).player(player).length
  }
}
