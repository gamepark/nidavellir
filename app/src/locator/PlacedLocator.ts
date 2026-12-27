import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { ItemContext, Locator } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { keepInside, readableWidth } from './readableCard'
import { center, getLayoutKey, getPlaces } from './TableLayout'

export type Place = { x: number; y: number; z?: number; scale: number }

/** The pieces of a player who is not displayed go to their panel, where they disappear */
export const getPanelPlace = (player: PlayerId, context: ItemContext): Place => ({ ...center(getPlaces().getPanel(player, context)), z: 8, scale: getPlaces().isPortrait ? 0.15 : 0.3 })

/** Between a card under the mouse and the edges of the table */
const hoverMargin = 0.6

/**
 * Under the mouse, every card reaches the same size, large enough to be read, and stays inside the table.
 * Nothing is measured on the screen: its place and its size are known.
 * @param standing Its bottom does not move, not to hide the button that is below
 */
export const growReadable = ({ x, y, scale }: Place, { width, height }: { width: number; height: number }, standing = false) => {
  const { xMin, xMax, yMin, yMax } = getPlaces().table
  const growth = readableWidth / (width * scale)
  const readableHeight = height * scale * growth
  const top = standing ? y - (readableHeight - height * scale) / 2 : y
  const left = keepInside(x, readableWidth, xMin + hoverMargin, xMax - hoverMargin) - x
  const up = keepInside(top, readableHeight, yMin + hoverMargin, yMax - hoverMargin) - y
  return [`translate3d(${left / scale}em, ${up / scale}em, 10em)`, `scale(${growth})`]
}

/** A piece lies at a place of the layout, at the size this place gives it */
export abstract class PlacedLocator extends Locator<PlayerId, MaterialType, LocationType> {
  abstract getPlace(item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>): Place

  getItemCoordinates(item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>) {
    const { x, y, z = 1 } = this.getPlace(item, context)
    return { x, y, z }
  }

  placeItem(item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>) {
    return [...super.placeItem(item, context), `scale(${this.getPlace(item, context).scale})`]
  }

  getPositionDependencies(location: Location<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>): unknown {
    return [getLayoutKey(context), this.countItems(location, context)]
  }
}
