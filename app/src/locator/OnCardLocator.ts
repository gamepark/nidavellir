import { CardId, isGiant, isValkyrie } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { ItemContext, Locator, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { getNotch } from '../material/tokens/tracks'
import { getLayoutKey } from './TableLayout'

/** The tokens of Idavoll lie on the strip at the top of the card: it is all that is seen of it in a command zone. The star of Loki is in the middle of the card he reserves */
export class OnCardLocator extends Locator<PlayerId, MaterialType, LocationType> {
  parentItemType = MaterialType.Card

  getPositionOnParent(location: Location, context: MaterialContext) {
    const card = context.rules.material(MaterialType.Card).getItem<CardId>(location.parent!)
    // In the sheet of the card, everything is seen: the tokens lie where they do on a real table
    if ((context as ItemContext).relativeToParent && card?.id.front !== undefined) {
      if (isValkyrie(card.id.front)) return location.x === undefined ? { x: 84, y: 14 } : { x: 32, y: getNotch(card.id.front, location.x).y * 100 }
      return { x: 50, y: 50 }
    }
    if (card?.location.type === LocationType.Tavern) return { x: 50, y: 55 }
    if (card?.id.front !== undefined && isValkyrie(card.id.front)) return { x: location.x === undefined ? 74 : 58, y: 9 }
    return { x: card?.id.front !== undefined && isGiant(card.id.front) ? 62 : 58, y: 9 }
  }

  getItemCoordinates() {
    return { z: 0.05 }
  }

  hide(item: MaterialItem, context: ItemContext) {
    const parent = this.getParentItem(item.location, context)
    if (!parent) return true
    return !!context.locators[parent.location.type]?.hide(parent, { ...context, type: MaterialType.Card, index: item.location.parent!, displayIndex: 0 })
  }

  getPositionDependencies(_location: Location, context: ItemContext) {
    return getLayoutKey(context)
  }
}
