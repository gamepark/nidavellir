import { usePlay } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { ButtonHTMLAttributes, FC } from 'react'
import { View } from '../../locator/TableLayout'
import { useChangeView } from '../useTable'

type ChoiceButtonProps = { move: MaterialMove } & ButtonHTMLAttributes<HTMLButtonElement>

/** The panel closes first: what you chose flies over the table */
export const ChoiceButton: FC<ChoiceButtonProps> = ({ move, ...props }) => {
  const play = usePlay()
  const changeView = useChangeView()
  const choose = () => {
    changeView(View.Chosen)
    play(move)
  }
  return <button {...props} onClick={choose} />
}
