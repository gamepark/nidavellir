import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { taverns } from '@gamepark/nidavellir/material/Tavern'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { PlacedLocator } from './PlacedLocator'
import { center, getPlaces, getTavernCardPosition, isTavernHidden } from './TableLayout'
import { TavernLocatorDescription } from './TavernLocatorDescription'

/** Three taverns side by side, each under its sign. The one where the players are choosing grows */
export class TavernLocator extends PlacedLocator {
  locationDescription = new TavernLocatorDescription()

  getLocations(context: MaterialContext) {
    return taverns.filter((id) => !isTavernHidden(id, context)).map((id) => ({ type: LocationType.Tavern, id }))
  }

  getLocationCoordinates(location: Location, context: MaterialContext) {
    if (!location.id) return { x: 75, y: 30 }
    return { ...center(getPlaces().getTavern(location.id, context).sign), z: 0.2 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const { cardWidth } = getPlaces().getTavern(item.location.id, context)
    return { ...getTavernCardPosition(item.location.id, item.location.x ?? 0, context), scale: cardWidth / cardDescription.width }
  }

  hide(item: MaterialItem, context: ItemContext) {
    return isTavernHidden(item.location.id, context) || !!getPlaces().getTavern(item.location.id, context).isSignOnly
  }

  /** A card grows in front of the others. On the open tavern, its bottom does not move: it does not hide the button that takes it */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    return getPlaces().getTavern(item.location.id, context).isBehind ? ['translateZ(10em)', 'scale(2.1)'] : ['translate3d(0, -17.5%, 10em)', 'scale(1.35)']
  }
}
