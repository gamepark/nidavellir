import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { taverns } from '@gamepark/nidavellir/material/Tavern'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { growReadable, PlacedLocator } from './PlacedLocator'
import { center, getOpenTavern, getPlaces, getTavernCardPosition, isTavernHidden } from './TableLayout'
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

  /** On the open tavern, the button that takes it stays in sight */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    return growReadable(this.getPlace(item, context), cardDescription, getOpenTavern(context) === item.location.id)
  }
}
