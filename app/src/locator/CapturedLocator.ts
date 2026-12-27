import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { commandZoneLocator } from './CommandZoneLocator'
import { PlacedLocator } from './PlacedLocator'

/** Under the giant who keeps it: the command zone, once opened, shows both */
export class CapturedLocator extends PlacedLocator {
  getPlace(item: MaterialItem, context: ItemContext) {
    const giant = this.getGiant(item, context)
    const place = commandZoneLocator.getPlace(giant, { ...context, index: item.location.parent! })
    return { ...place, z: place.z! - 0.02 }
  }

  hide(item: MaterialItem, context: ItemContext) {
    return commandZoneLocator.hide(this.getGiant(item, context), context)
  }

  private getGiant(item: MaterialItem, { rules }: ItemContext) {
    return rules.material(MaterialType.Card).getItem(item.location.parent!)
  }
}
