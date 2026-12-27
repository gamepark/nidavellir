import { ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { PlacedLocator } from './PlacedLocator'
import { center, getGridPlace, getOpenView, getPlaces, stageDepth, View } from './TableLayout'

/** The heroes come in front of the table when a hero can be recruited, or when someone asks to see them */
export class HeroDeckLocator extends PlacedLocator {
  getPlace(item: MaterialItem, context: ItemContext) {
    if (this.hide(item, context)) return { ...center(getPlaces().getViewButton(View.Heroes, context)), z: 4, scale: 0.3 }
    const { grid } = getPlaces().stage.heroes
    return { ...getGridPlace(grid, item.location.x ?? 0), z: stageDepth + 2, scale: grid.size / cardDescription.width }
  }

  hide(_item: MaterialItem, context: ItemContext) {
    return getOpenView(context) !== View.Heroes
  }

  /** The hero is read at the side: nothing has to grow over the others */
  getHoverTransform() {
    return []
  }
}
