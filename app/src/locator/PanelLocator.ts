import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { growReadable, Place, PlacedLocator } from './PlacedLocator'
import { getSpread } from './spread'

/** Over the panel, and under its buttons */
const depth = 8

const getSpreadCard = (item: MaterialItem, context: ItemContext) => {
  if (context.type !== MaterialType.Card) return
  // Once it is played, the same card goes to its new location
  return getSpread(context)?.cards.find(({ index, item: { location } }) => index === context.index && location.type === item.location.type && location.id === item.location.id)
}

export const isOnPanel = (item: MaterialItem, context: ItemContext) => getSpreadCard(item, context) !== undefined

/**
 * Displays the cards that lie on a panel while you decide what becomes of them, wherever they are in the game: see Spread.
 * It has no location of its own: the description of the cards chooses it (see DwarfCardDescription.getLocator)
 */
class PanelLocator extends PlacedLocator {
  getPlace(item: MaterialItem, context: ItemContext): Place {
    const { x, y } = getSpreadCard(item, context)!
    return { x, y, z: depth, scale: getSpread(context)!.cardWidth / cardDescription.width }
  }

  getHoverTransform(item: MaterialItem, context: ItemContext) {
    return growReadable(this.getPlace(item, context), cardDescription, true)
  }

  getPositionDependencies(location: Location, context: MaterialContext) {
    // The cards share the room of the panel
    return [super.getPositionDependencies(location, context as ItemContext), getSpread(context)?.cards.map(({ index }) => index)]
  }
}

export const panelLocator = new PanelLocator()
