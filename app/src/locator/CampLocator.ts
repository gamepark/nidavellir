import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { ItemContext, LocationDescription, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { css } from '@emotion/react'
import campSign from '../images/tavern/camp.png'
import { cardDescription } from '../material/DwarfCardDescription'
import { growReadable, PlacedLocator } from './PlacedLocator'
import { CampHelp } from './rules/CampHelp'
import { center, getCampCardPosition, getPlaces, isCampOpen, getOpenTavern } from './TableLayout'
import { colors } from '../theme/style'

class CampDescription extends LocationDescription {
  image = campSign
  help = CampHelp

  getLocationSize(_location: Location, context: MaterialContext) {
    const { width, height } = getPlaces().getCamp(context)?.sign ?? { width: 1, height: 1 }
    return { width, height }
  }

  /** Its picture is small, beside the title */
  getHelpImage() {
    return undefined
  }

  getExtraCss() {
    return css`
      background-size: contain;
      background-position: center;
      background-repeat: no-repeat;
      filter: drop-shadow(0 0.4em 0.4em ${colors.shadow});
    `
  }
}

/** The camp of Thingvellir: its cards are in sight while everybody bids, then as long as someone can go there */
export class CampLocator extends PlacedLocator {
  locationDescription = new CampDescription()

  getLocations(context: MaterialContext) {
    return getPlaces().getCamp(context) ? [{ type: LocationType.Camp }] : []
  }

  getLocationCoordinates(_location: Location, context: MaterialContext) {
    return { ...center(getPlaces().getCamp(context)!.sign), z: 0.2 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const camp = getPlaces().getCamp(context)
    const position = getCampCardPosition(item.location.x ?? 0, context)
    // Behind the sign of the first tavern when nothing of the camp is displayed
    if (!camp || !position) return { ...center(getPlaces().getTavern(1, context).sign), z: 0.1, scale: 0.4 }
    return { ...position, scale: camp.cardWidth / cardDescription.width }
  }

  hide(_item: MaterialItem, context: ItemContext) {
    return !getPlaces().getCamp(context)?.area
  }

  /** The button that takes it stays in sight */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    return growReadable(this.getPlace(item, context), cardDescription, getOpenTavern(context) !== undefined && isCampOpen(context))
  }
}
