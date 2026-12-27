import { ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { coinDescription } from '../material/CoinDescription'
import { PlacedLocator } from './PlacedLocator'
import { center, countCoinChoices, getGridPlace, getOpenView, getPlaces, stageDepth, View } from './TableLayout'

/** One pile per value, in front of the table when you improve a coin, or when someone asks to see them */
export class TreasureLocator extends PlacedLocator {
  getPlace(item: MaterialItem, context: ItemContext) {
    if (this.hide(item, context)) return { ...center(getPlaces().getViewButton(View.Treasure, context)), z: 4, scale: 0.5 }
    const { x: value = 0, z = 0 } = item.location
    const { grid } = getPlaces().stage.getTreasure(countCoinChoices(context), context)
    const { x, y } = getGridPlace(grid, value)
    return { x: x + z * grid.size * 0.08, y, z: stageDepth + 2 + z * 0.1, scale: grid.size / coinDescription.diameter }
  }

  hide(_item: MaterialItem, context: ItemContext) {
    return getOpenView(context) !== View.Treasure
  }
}
