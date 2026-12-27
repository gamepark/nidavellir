import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { DropAreaDescription, ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { orderBy } from 'es-toolkit/compat'
import { coinDescription } from '../material/CoinDescription'
import { cardDescription } from '../material/DwarfCardDescription'
import { getPanelPlace, getSpreadPlace, growReadable, PlacedLocator } from './PlacedLocator'
import { center, getMe, getPlaces, isShown } from './TableLayout'

/** Only a coin dropped here comes back in hand: a click on the area would say nothing about which one */
class HandDescription extends DropAreaDescription {
  borderRadius = 1.5

  getLocationSize(_location: Location, context: MaterialContext) {
    const { width, height } = getPlaces().getHand(context)
    return { width, height }
  }

  canLongClick() {
    return false
  }
}

/** The coins at the left of the army, by value. The cards drawn to choose one are in a dialog */
export class PlayerHandLocator extends PlacedLocator {
  locationDescription = new HandDescription()

  getLocations(context: MaterialContext) {
    const player = getMe(context)
    return isShown(player, context) && getPlaces().hasCoins(context) ? [{ type: LocationType.Hand, player }] : []
  }

  getLocationCoordinates(_location: Location, context: MaterialContext) {
    return { ...center(getPlaces().getHand(context)), z: 0.2 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const { player } = item.location
    if (this.isHidden(item, context)) return getPanelPlace(player!, context)
    if (context.type === MaterialType.Card) {
      const { xMin, xMax, yMin, yMax } = getPlaces().table
      return { x: (xMin + xMax) / 2 + (item.location.x ?? 0), y: (yMin + yMax) / 2, z: 6, scale: 2 }
    }
    const { x, y, size } = getPlaces().getHandCoin(this.getItemIndex(item, context), this.countItems(item.location, context), player, context)
    // The one you have just touched rises from the others, until you touch its place
    if (item.selected) return { x, y: y - size * 0.22, z: 3, scale: (size * 1.2) / coinDescription.diameter }
    return { x, y, scale: size / coinDescription.diameter }
  }

  isHidden(item: MaterialItem, context: ItemContext) {
    return context.type === MaterialType.Card ? item.location.player !== getMe(context) : !isShown(item.location.player, context) || !getPlaces().hasCoins(context)
  }

  hide(item: MaterialItem, context: ItemContext) {
    if (context.type === MaterialType.Card) return !getSpreadPlace(item, context)
    return this.isHidden(item, context)
  }

  /** Only Thrud, that waits for a new class */
  getHoverTransform(item: MaterialItem, context: ItemContext) {
    const spread = getSpreadPlace(item, context)
    return spread ? growReadable(spread, cardDescription) : []
  }

  getItemIndex(item: MaterialItem, { player, rules, index }: ItemContext) {
    // The coins of the others are hidden: their order must not tell anything
    if (item.location.player !== player) return item.location.x!
    const coins = rules.material(MaterialType.Coin).location(LocationType.Hand).player(player)
    return orderBy(coins.getIndexes(), [(c) => Coins[coins.getItem(c)!.id as Coin].value, (c) => coins.getItem(c)!.location.x!], ['asc', 'asc']).indexOf(index)
  }

  getPositionDependencies(location: Location, context: ItemContext) {
    const coins = context.rules.material(MaterialType.Coin).player(location.player)
    return [super.getPositionDependencies(location, context), coins.location(LocationType.Hand).getIndexes(), coins.location(LocationType.PlayerBoard).getIndexes()]
  }
}
