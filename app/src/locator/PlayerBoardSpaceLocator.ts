import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace, tokenSpaces } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { ItemContext, MaterialContext } from '@gamepark/react-game'
import { Location, MaterialItem } from '@gamepark/rules-api'
import { coinDescription } from '../material/CoinDescription'
import { getPanelPlace, PlacedLocator } from './PlacedLocator'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerBoardSpaceDescription } from './PlayerBoardSpaceDescription'
import { center, getGemShowcase, getMe, getOpenTavern, getPlaces, getPouchPosition, getQueueCoinPosition, getSignCoin, isGemShowcase, isLateBidding, isShown, isTavernHidden, stageDepth } from './TableLayout'

const isTavern = (space: PlayerBoardSpace | Tavern): space is Tavern => space <= PlayerBoardSpace.ShiningHorse

/**
 * The spaces of the player board, without the board: the taverns are the signs, the pouch is next to the coins in hand,
 * and the gem is on the panel of the player.
 */
export class PlayerBoardSpaceLocator extends PlacedLocator {
  locationDescription = new PlayerBoardSpaceDescription()

  getLocations(context: MaterialContext) {
    const player = getMe(context)
    return tokenSpaces.filter((id) => (isTavern(id) ? !isTavernHidden(id, context) : isShown(player, context) && getPlaces().hasCoins(context) && !isLateBidding(context))).map((id) => ({ type: LocationType.PlayerBoard, id, player }))
  }

  getLocationCoordinates(location: Location, context: MaterialContext) {
    if (isTavern(location.id)) return { ...center(getPlaces().getTavern(location.id, context).sign), z: 0.3 }
    const { x, y } = getPouchPosition(location.id, context)
    return { x, y, z: 0.3 }
  }

  getPlace(item: MaterialItem, context: ItemContext) {
    const { id, player } = item.location
    if (context.type === MaterialType.Gem) {
      if (isGemShowcase(context)) {
        const { getGem, scale } = getGemShowcase(context)
        return { ...getGem(player!), z: stageDepth + 1, scale }
      }
      const { getPanel, gem } = getPlaces()
      const { x, y, height } = getPanel(player!, context)
      // On the corner of the avatar
      return { x: x + gem.x, y: y + height + gem.y, scale: gem.scale }
    }
    if (isTavern(id)) {
      const inQueue = getOpenTavern(context) === id && getQueueCoinPosition(player!, context)
      if (inQueue) return { ...inQueue, scale: getPlaces().queueCoin.size / coinDescription.diameter }
      if (player === getMe(context) && !isTavernHidden(id, context)) {
        const { x, y, size } = getSignCoin(id, context)
        return { x, y, scale: size / coinDescription.diameter }
      }
    } else if (isShown(player, context) && getPlaces().hasCoins(context)) {
      const { x, y, size } = getPouchPosition(id, context)
      return { x, y, scale: size / coinDescription.diameter }
    }
    return getPanelPlace(player!, context)
  }

  hide(item: MaterialItem, context: ItemContext) {
    const { id, player } = item.location
    if (context.type === MaterialType.Gem) return false
    if (!isTavern(id)) return !isShown(player, context) || !getPlaces().hasCoins(context)
    return isTavernHidden(id, context) || ((getOpenTavern(context) !== id || !getQueueCoinPosition(player!, context)) && player !== getMe(context))
  }
}
