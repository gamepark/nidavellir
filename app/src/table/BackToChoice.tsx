import { css } from '@emotion/react'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { goldButtonCss } from '../dialog/dialogCss'
import { getMe, getNeededView, getOpenView, hasJustChosen, View } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { useChangeView, useTable } from './useTable'

const width = 34
const height = 6.4

/** You closed the window of a choice to look at your army, or at anything else: the way back to it, always at the same place. A class is chosen on the table itself (see PlaceCardButtons) */
export const BackToChoice: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const changeView = useChangeView()
  const needed = getNeededView(context)
  const isMine = player !== undefined && rules.isTurnToPlay(player)
  if (rules.game.tutorial || !isMine || needed === undefined || needed === View.Class || getOpenView(context) !== undefined || hasJustChosen(context)) return null
  const { xMin, xMax, yMax } = places.table
  // Above the button that shows the whole army, on a vertical screen
  const bottom = places.isPortrait ? 7 : 2.5
  return (
    <div css={[placeCss({ x: (xMin + xMax - width) / 2, y: yMax - bottom - height, width, height }), choiceCss]}>
      <button css={goldButtonCss} onClick={() => changeView(getMe(context))}>
        {t('view.choice')}
      </button>
    </div>
  )
}

const choiceCss = css`
  transform: translateZ(12em);

  > button {
    width: 100%;
    height: 100%;
  }
`
