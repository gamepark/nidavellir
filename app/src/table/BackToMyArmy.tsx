import { useDndMonitor } from '@dnd-kit/core'
import { FC } from 'react'
import { getMe, getShownPlayer } from '../locator/TableLayout'
import { useChangeView, useTable } from './useTable'

/** Whoever takes a piece while looking at the army of someone else needs their own to drop it */
export const BackToMyArmy: FC = () => {
  const { context } = useTable()
  const changeView = useChangeView()
  const me = getMe(context)
  const isAway = getShownPlayer(context) !== me
  useDndMonitor({ onDragStart: () => isAway && changeView(me) })
  return null
}
