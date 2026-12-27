import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { ArmyLocatorDescription } from './ArmyLocatorDescription'
import { getPanelPlace, getSpreadPlace, growReadable, PlacedLocator } from './PlacedLocator'
import { center, getArmyCardPlace, getColumnRect, getShownPlayer, isArmyFolded, isShown } from './TableLayout'

export class ArmyLocator extends PlacedLocator {
  locationDescription = new ArmyLocatorDescription()

  getLocations(context: MaterialContext): Location[] {
    const player = getShownPlayer(context)
    return dwarfTypes.map((id) => ({ type: LocationType.Army, id, player }))
  }

  getLocationCoordinates(location: Location, context: MaterialContext) {
    return { ...center(getColumnRect(location.id, context)), z: 0.1 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const { id, player } = item.location
    if (!isShown(player, context)) return getPanelPlace(player!, context)
    const army = new Army(context.rules.game, player!)
    const cards = army.getCardOfType(id).getItems()
    const grade = army.getGradeIndex(item)
    const last = Math.max(...cards.map((card) => army.getGradeIndex(card)), grade)
    const { x, y, width } = getArmyCardPlace(id, grade, last + 1, context)
    return { x, y, z: 1 + item.location.x! * 0.05, scale: width / cardDescription.width }
  }

  /** Most cards of a column are under the next ones */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    const spread = getSpreadPlace(item, context)
    return growReadable(spread ?? this.getPlace(item, context), cardDescription, !!spread)
  }

  hide(item: MaterialItem, context: ItemContext) {
    if (getSpreadPlace(item, context)) return false
    return isArmyFolded(context) || !isShown(item.location.player, context)
  }
}
