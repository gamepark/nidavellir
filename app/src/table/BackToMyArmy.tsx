import { useDndMonitor } from '@dnd-kit/core'
import { FC } from 'react'
import { getMe, getShownPlayer } from '../locator/TableLayout'
import { useCloseArmy, useTable } from './useTable'

/** Whoever takes a piece while looking at the army of someone else needs their own to drop it */
export const BackToMyArmy: FC = () => {
  const { context } = useTable()
  const closeArmy = useCloseArmy()
  const isAway = getShownPlayer(context) !== getMe(context)
  useDndMonitor({ onDragStart: () => isAway && closeArmy() })
  return null
}
