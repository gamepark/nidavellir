import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { cardDescription } from '../material/DwarfCardDescription'
import { PlacedLocator } from './PlacedLocator'
import { center, getOpenView, getPlaces, stageDepth, View } from './TableLayout'

/** The piece that comes with a distinction lies on its corner */
const owners: Partial<Record<MaterialType, Distinction>> = {
  [MaterialType.Gem]: Distinction.CrownJeweler,
  [MaterialType.Card]: Distinction.KingsGreatArmorer,
  [MaterialType.Coin]: Distinction.HuntingMaster
}

export class DistinctionDeckLocator extends PlacedLocator {
  getPlace(item: MaterialItem, context: ItemContext) {
    if (this.hide(item, context)) return { ...center(getPlaces().getViewButton(View.Distinctions, context)), z: 4, scale: 0.3 }
    const owner = owners[context.type as MaterialType]
    const { x, y, size } = getPlaces().stage.distinctions.getCard((owner ?? (item.id as Distinction)) - 1)
    if (owner === undefined) return { x, y, z: stageDepth + 2, scale: size / cardDescription.width }
    return { x: x + size * 0.32, y: y + size * 0.5, z: stageDepth + 4, scale: size * (context.type === MaterialType.Card ? 0.074 : 0.087) }
  }

  hide(_item: MaterialItem, context: ItemContext) {
    return getOpenView(context) !== View.Distinctions
  }
}
