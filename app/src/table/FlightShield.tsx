import { css, keyframes } from '@emotion/react'
import { useAnimation } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { FC } from 'react'
import { isChosenCard, isGivenCoin, isGreatGain, isMyChoice } from '../animation/showcase'
import { stageDepth } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** While a card flies, the table steps back behind it, and the player who chose it cannot choose twice */
export const FlightShield: FC = () => {
  const { rules, player, places } = useTable()
  const animation = useAnimation<MaterialMove>(({ move }) => [isGreatGain, isChosenCard, isGivenCoin].some((isShown) => isShown(move, rules)))
  if (!animation) return null
  const isGreat = isGreatGain(animation.move, rules) && !isMyChoice(animation.move, rules, player)
  const isMine = rules.getActivePlayer() === player
  if (!isGreat && !isMine) return null
  const { xMin, xMax, yMin, yMax } = places.table
  return (
    <div
      css={[placeCss({ x: xMin - 60, y: yMin, width: xMax - xMin + 120, height: yMax - yMin + 60 }), shieldCss, isGreat && darkCss]}
      style={{ pointerEvents: isMine ? 'auto' : 'none', animationDuration: `${animation.duration}s` }}
    />
  )
}

const shieldCss = css`
  transform: translateZ(${stageDepth + 5}em);
`

const dusk = keyframes`
  0%, 100% { opacity: 0; }
  22%, 72% { opacity: 1; }
`

const darkCss = css`
  background: #0b0d0f99;
  animation: ${dusk} linear both;
`
