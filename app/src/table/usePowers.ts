import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { useLegalMoves, usePlay } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType, isMoveItemType } from '@gamepark/rules-api'
import { useTranslation } from 'react-i18next'
import { getMe, getNeededView, getOpenView, hasJustChosen, View } from '../locator/TableLayout'
import { useChangeView, useTable } from './useTable'

export type Power = {
  /** The card that has it */
  index: number
  label: string
  use: () => void
}

/** The cards of your command zone you can use now. Loki and Freya are not there: their question is already on the table, and stays there */
export const usePowers = (): Power[] => {
  const { t } = useTranslation()
  const { rules, player, context } = useTable()
  const play = usePlay()
  const changeView = useChangeView()
  // Frigg puts a card of the tavern under the deck
  const canReplace = useLegalMoves((move) => isMoveItemType(MaterialType.Card)(move) && [LocationType.Age1Deck, LocationType.Age2Deck].includes(move.location.type!)).length > 0
  const thor = useLegalMoves<DeleteItem>(isDeleteItemType(MaterialType.PowerToken))[0]
  const view = getOpenView(context)
  const isOdinClosed = getNeededView(context) === View.Odin && view === undefined && !hasJustChosen(context)
  const uses: [Card, string, (() => void) | false | undefined][] = [
    [Card.Frigg, 'header.frigg.use', canReplace && view !== View.Frigg && (() => changeView(View.Frigg))],
    [Card.Thor, 'thor.use', thor && (() => play(thor))],
    [Card.Odin, 'odin.use', isOdinClosed && (() => changeView(getMe(context)))]
  ]
  if (player === undefined) return []
  return uses.flatMap(([card, label, use]) => {
    if (!use) return []
    const index = rules
      .material(MaterialType.Card)
      .location(LocationType.CommandZone)
      .player(player)
      .id((id: CardId) => id.front === card)
      .getIndexes()[0]
    return index === undefined ? [] : [{ index, label: t(label), use }]
  })
}
