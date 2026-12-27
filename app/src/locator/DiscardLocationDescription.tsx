import { DropAreaDescription, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { getPlaces } from './TableLayout'

export class DiscardLocationDescription extends DropAreaDescription {
  borderRadius = 0.5

  getLocationSize(_location: Location, context: MaterialContext) {
    const { width, height } = getPlaces().getDiscardArea(context)
    return { width, height }
  }
}
