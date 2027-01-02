import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, LocationContext, MaterialContext, PileLocator } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { DiscardLocationDescription } from './DiscardLocationDescription'
import { growReadable } from './PlacedLocator'
import { center, getLayoutKey, getPlaces } from './TableLayout'

/** The cards discarded, next to the deck */
export class DiscardLocator extends PileLocator {
  locationDescription = new DiscardLocationDescription()
  limit = 3

  getCoordinates() {
    return { ...getPlaces().piles.discard, z: 0.5 }
  }

  getLocationCoordinates(_location: Location, context: MaterialContext) {
    return { ...center(getPlaces().getDiscardArea(context)), z: 0.5 }
  }

  placeLocation(location: Location, context: LocationContext) {
    const transform = super.placeLocation(location, context)
    if (!context.canDrop) transform.push('translateZ(10em)')
    return transform
  }

  placeItem(item: MaterialItem, context: ItemContext) {
    return [...super.placeItem(item, context), `scale(${getPlaces().piles.cardWidth / cardDescription.width})`]
  }

  getHoverTransform(_item: MaterialItem, context: ItemContext) {
    if (context.type !== MaterialType.Card) return []
    const { discard, cardWidth } = getPlaces().piles
    return growReadable({ ...discard, scale: cardWidth / cardDescription.width }, cardDescription)
  }

  /** Tidy: the coins disappear, and the cards make a straight pile */
  hide(item: MaterialItem, context: ItemContext) {
    return context.type === MaterialType.Coin || super.hide(item, context)
  }

  getPositionDependencies(location: Location, context: ItemContext) {
    return [super.getPositionDependencies(location, context), getLayoutKey(context)]
  }

  radius = 0
  maxAngle = 0
}
