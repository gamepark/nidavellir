import { css } from '@emotion/react'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves, usePlay } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { isEqual } from 'es-toolkit'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getShownPlayer, isTableCovered, isWholeArmy, Rect } from '../locator/TableLayout'
import { recruitButtonCss } from '../theme/moveButtonCss'
import { getLastBids } from './lastBids'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** The last two coins have only one place to go: one touch puts both in the pouch */
export const LastBidsButton: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const play = usePlay()
  const legalMoves = useLegalMoves<MaterialMove>()
  // The tutorial explains the coins one after the other
  if (rules.game.tutorial || rules.game.rule?.id !== RuleId.Bids || player === undefined || !rules.isTurnToPlay(player)) return null
  if (getShownPlayer(context) !== player || isTableCovered(context)) return null
  const moves = getLastBids(rules, player)
  // Once played, they are still in hand until the animation starts: a second touch must not play them again
  if (moves.length !== 2 || !legalMoves.some((move) => isEqual(move, moves[0]))) return null
  const coins = moves.map((_, index) => (places.isPortrait ? places.getPouchCoin(index, context) : places.getHandCoin(index, 2, player, context)))
  const right = Math.max(...coins.map(({ x, size }) => x + size / 2))
  const top = Math.min(...coins.map(({ y, size }) => y - size / 2))
  const bottom = Math.max(...coins.map(({ y, size }) => y + size / 2))
  const { x: pouchX, y: pouchY, size: pouchSize } = places.getPouchCoin(0, context)
  const button: Rect = isWholeArmy(context) ? { x: pouchX - pouchSize / 2, y: pouchY + pouchSize / 2 + 1.2, width: 18.8, height: 7.2 } : places.isPortrait ? { x: right + 1, y: (top + bottom) / 2 - 3, width: places.table.xMax - right - 1.6, height: 6 } : { x: right + 2.4, y: (top + bottom) / 2 - 3.6, width: 18, height: 7.2 }
  const confirm = () => moves.forEach((move) => play(move))
  return (
    <button css={[placeCss(button), frontCss, buttonCss]} onClick={confirm}>
      <span css={[recruitButtonCss, labelCss]}>{t('bid.confirm')}</span>
    </button>
  )
}

const frontCss = css`
  transform: translateZ(8em);
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
`

const buttonCss = css`
  display: flex;
`

const labelCss = css`
  width: 100%;
  min-height: 0;
  padding: 0 0.7em 0 0.3em;
  justify-content: center;
  font-size: 2.4em;
`
