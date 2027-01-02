import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { DropAreaDescription, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { ColumnDropArea } from './ColumnDropArea'
import { getColumnRect } from './TableLayout'

export class CommandZoneDescription extends DropAreaDescription {
  Component = ColumnDropArea
  borderRadius = 0.3

  getLocationSize(_location: Location, context: MaterialContext) {
    const { width, height } = getColumnRect(DwarfType.Neutral, context)
    return { width, height }
  }
}
