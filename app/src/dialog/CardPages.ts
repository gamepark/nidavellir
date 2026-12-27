import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { usePlay } from '@gamepark/react-game'
import { HelpDisplayType, HelpHistory, MaterialMoveBuilder } from '@gamepark/rules-api'
import { createContext, useContext } from 'react'
import { useTable } from '../table/useTable'

/** Inside a dialog of the game, a card is read on the next page of this dialog, with an arrow to come back */
export const CardPages = createContext<((card: Card) => void) | undefined>(undefined)

/** The card of the game with this front: it tells whose it is, and its tokens come with it */
export const useCardItem = () => {
  const { rules } = useTable()
  return (front: Card) => {
    const card = rules.material(MaterialType.Card).id((id: CardId) => id.front === front)
    return card.length ? { item: card.getItem<CardId>()!, itemIndex: card.getIndex() } : { item: { id: { front } }, itemIndex: undefined }
  }
}

/** Opens the sheet of a card from anywhere: a header, the history, another sheet, or a dialog of the game */
export const useOpenCard = () => {
  const openPage = useContext(CardPages)
  const getCardItem = useCardItem()
  const { rules } = useTable()
  const play = usePlay()
  if (openPage) return openPage
  return (front: Card) => {
    const history = rules.game.helpDisplay ? HelpHistory.Keep : undefined
    play(MaterialMoveBuilder.displayHelp({ type: HelpDisplayType.Material, itemType: MaterialType.Card, ...getCardItem(front) }, history), { transient: true })
  }
}
