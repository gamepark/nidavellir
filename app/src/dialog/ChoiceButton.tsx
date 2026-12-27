import { usePlay } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { ButtonHTMLAttributes, FC } from 'react'
import { View } from '../locator/TableLayout'
import { useChangeView, useCloseModal } from '../table/useTable'

/** The dialog closes first: what you chose flies over the table */
export const useChoose = () => {
  const play = usePlay()
  const changeView = useChangeView()
  const closeModal = useCloseModal()
  return (...moves: MaterialMove[]) => {
    changeView(View.Chosen)
    closeModal()
    moves.forEach((move) => play(move))
  }
}

export const ChoiceButton: FC<{ move: MaterialMove } & ButtonHTMLAttributes<HTMLButtonElement>> = ({ move, ...props }) => {
  const choose = useChoose()
  return <button {...props} onClick={() => choose(move)} />
}
