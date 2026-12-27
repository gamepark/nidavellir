import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { TableContext } from '../locator/TableLayout'

export const hasCard = (card: Card, { rules, player }: TableContext) =>
  rules
    .material(MaterialType.Card)
    .player(player)
    .id(({ front }: CardId) => front === card).length > 0

/** The card that lets a player take something back from the discard pile, when it can only be one of the two */
export const getDiscardSource = (context: TableContext) => {
  const sources = [Card.Andumia, Card.Brisingamens].filter((card) => hasCard(card, context))
  return sources.length === 1 ? sources[0] : undefined
}
