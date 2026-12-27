import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { DeckLocator, ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { getLayoutKey, getPlaces } from './TableLayout'

/** Only the deck of the current age */
export class AgeDeckLocator extends DeckLocator {
  limit = 10

  getCoordinates() {
    return { ...getPlaces().piles.deck, z: 0.5 }
  }

  hide(item: MaterialItem, context: ItemContext) {
    if (item.location.type === LocationType.Age2Deck && context.rules.material(MaterialType.Card).location(LocationType.Age1Deck).length) return true
    return super.hide(item, context)
  }

  placeItem(item: MaterialItem, context: ItemContext) {
    return [...super.placeItem(item, context), `scale(${getPlaces().piles.cardWidth / cardDescription.width})`]
  }

  getPositionDependencies(location: MaterialItem['location'], context: ItemContext) {
    return [super.getPositionDependencies(location, context), getLayoutKey(context), context.rules.material(MaterialType.Card).location(LocationType.Age1Deck).length > 0]
  }
}
