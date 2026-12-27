import { useDndContext } from '@dnd-kit/core'
import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { useDraggedItem } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { isLosingCard } from '../locator/TableLayout'
import { colors, displayFont } from '../theme/theme'
import { placeCss } from './placeCss'
import { RunePlate } from './RunePlate'
import { useTable } from './useTable'

/** While you drag a card you must lose: where to drop it, around the discard pile */
export const DiscardZone: FC = () => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const dragged = useDraggedItem()
  const { over } = useDndContext()
  if (dragged?.type !== MaterialType.Card || !isLosingCard(context)) return null
  const isOver = over?.data.current?.type === LocationType.Discard
  return (
    <div css={[placeCss(places.getDiscardArea(context)), zoneCss, isOver && overCss]}>
      <div css={runeCss}>
        <RunePlate rune="discard" />
      </div>
      <b>{t('rule.card.moves.discard')}</b>
    </div>
  )
}

const zoneCss = css`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.2em;
  border: 0.35em dashed ${colors.gold};
  background: radial-gradient(ellipse at 50% 60%, #7a2c12d9, #1a1210e6 75%);
  color: #ffe08a;
  pointer-events: none;
  transform: translateZ(14em);

  > b {
    font: bold 4.2em / 1 ${displayFont};
    text-shadow: 0 0.06em 0.1em #000;
  }
`

const overCss = css`
  background: radial-gradient(ellipse at 50% 60%, #c4501df2, #3a1a10f2 80%);
  box-shadow: 0 0 3em #ff9a3c;
`

const runeCss = css`
  width: 9em;
`
