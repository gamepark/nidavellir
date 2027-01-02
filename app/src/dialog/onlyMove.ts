import { MoveItem } from '@gamepark/rules-api'

/** What a long press on a card plays: nothing when there is still a place to choose */
export const getOnlyMove = (moves: MoveItem[], index: number) => {
  const own = moves.filter((move) => move.itemIndex === index)
  return own.length === 1 ? own[0] : undefined
}
