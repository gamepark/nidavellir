import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { useDndMonitor } from '@dnd-kit/core'
import { useDraggedItem, useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, Location, MoveItem } from '@gamepark/rules-api'
import { useState } from 'react'
import { armyColumns, getColumnRect, Rect } from '../locator/TableLayout'
import { underScreen } from './placeCss'
import { useTable } from './useTable'

export type DropBand = { type: DwarfType; rect: Rect }

/** At least, for a card that comes from a tavern: on a small screen, little more than the headers of the army is in sight */
const bandHeight = 16

const destinations = [LocationType.Army, LocationType.CommandZone]

/** In parts of the width of the screen */
const awayDistance = 0.1

/**
 * Whether the card you drag is away from its place. A mercenary leaves the command zone from inside a band:
 * a slight move, or bringing it back, must not enroll it
 */
export const useIsDraggedAway = () => {
  const [isAway, setAway] = useState(false)
  useDndMonitor({
    onDragMove: ({ delta }) => setAway(Math.hypot(delta.x, delta.y) > window.innerWidth * awayDistance),
    onDragEnd: () => setAway(false),
    onDragCancel: () => setAway(false)
  })
  return isAway
}

/** The neutral column is the command zone */
export const getColumnOf = (location: Partial<Location>): DwarfType => (location.type === LocationType.CommandZone ? DwarfType.Neutral : location.id)

/**
 * A column is too narrow for a finger on a vertical screen. While you drag a card, the columns that take it share the whole width:
 * one large band, or two. With more columns than that, they stay as they are.
 */
export const useDropBands = (): DropBand[] => {
  const { rules, context, places } = useTable()
  const dragged = useDraggedItem()
  const moves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Card)(move) && dragged?.type === MaterialType.Card && move.itemIndex === dragged.index)
  if (!places.isPortrait || !moves.length || moves.some(({ location }) => !destinations.includes(location.type!))) return []
  const types = armyColumns.filter((type) => moves.some(({ location }) => getColumnOf(location) === type))
  if (types.length > 2) return []
  const { xMin, xMax, yMax } = places.table
  // A card of the camp starts just above the army: the band must not be under the finger already
  const isFromTavern = rules.material(MaterialType.Card).getItem(dragged!.index).location.type === LocationType.Tavern
  const width = (xMax - xMin) / types.length
  return types.map((type, index) => {
    const { y: armyTop } = getColumnRect(type, context)
    const y = isFromTavern ? Math.min(armyTop, yMax - bandHeight) : armyTop
    return { type, rect: { x: xMin + index * width, y, width, height: yMax + underScreen - y } }
  })
}
