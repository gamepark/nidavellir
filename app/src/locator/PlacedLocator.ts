import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { ItemContext, Locator } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { center, getLayoutKey, getPlaces } from './TableLayout'

export type Place = { x: number; y: number; z?: number; scale: number }

/** The pieces of a player who is not displayed go to their panel, where they disappear */
export const getPanelPlace = (player: PlayerId, context: ItemContext): Place => ({ ...center(getPlaces().getPanel(player, context)), z: 8, scale: getPlaces().isPortrait ? 0.15 : 0.3 })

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
