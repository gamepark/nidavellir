import { DropAreaDescription, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { ColumnDropArea } from './ColumnDropArea'
import { getColumnRect } from './TableLayout'

/** The whole column takes the card. Its color is drawn by ArmyColumns */
export class ArmyLocatorDescription extends DropAreaDescription {
  Component = ColumnDropArea
  borderRadius = 0.3

  /** A column takes the card that is dropped on it: it says nothing about which card a click would take */
  canLongClick() {
    return false
  }

  getLocationSize(location: Location, context: MaterialContext) {
    const { width, height } = getColumnRect(location.id, context)
    return { width, height }
  }
}
