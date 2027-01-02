import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace, tokenSpaces } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { MaterialMove, MaterialRules } from '@gamepark/rules-api'

/** Once every tavern has a coin, the coins left can only go to the pouch: one gesture is enough for both */
export const getLastBids = (rules: MaterialRules, player?: PlayerId): MaterialMove[] => {
  if (!player) return []
  const playerCoins = rules.material(MaterialType.Coin).player(player)
  const coinsInHand = playerCoins.location(LocationType.Hand)
  const coinsOnBoard = playerCoins.location(LocationType.PlayerBoard)
  const freeSpaces = tokenSpaces.filter((space) => !coinsOnBoard.locationId(space).length)
  if (coinsInHand.length !== 1 && (coinsInHand.length !== 2 || freeSpaces[0] !== PlayerBoardSpace.Pouch1)) return []
  return coinsInHand.getIndexes().map((index, i) => coinsInHand.index(index).moveItem({ type: LocationType.PlayerBoard, player, id: freeSpaces[i] }))
}
