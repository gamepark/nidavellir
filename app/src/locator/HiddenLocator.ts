import { ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { PlacedLocator } from './PlacedLocator'
import { center, getPlaces, Rect } from './TableLayout'

type GetRect = (item: MaterialItem, context: ItemContext) => Rect | undefined

/** What stays out of sight comes from here, or goes there */
export class HiddenLocator extends PlacedLocator {
  constructor(private readonly getRect: GetRect) {
    super()
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    return { ...center(this.getRect(item, context) ?? getPlaces().getTavern(1, context).sign), z: 0.1, scale: 0.4 }
  }

  hide() {
    return true
  }
}
