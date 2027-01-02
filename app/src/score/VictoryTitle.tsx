import { css, keyframes } from '@emotion/react'
import { useResultReveal, useResultText } from '@gamepark/react-game'
import { FC } from 'react'
import { colors } from '../theme/theme'

/** Who wins, once the points are counted. When the game has just ended, the name is struck like a coin, in a burst of gold */
export const VictoryTitle: FC = () => {
  const text = useResultText()
  const { start } = useResultReveal()
  return <span css={[titleCss, start !== undefined && struckCss]}>{text}</span>
}

const strike = keyframes`
  0% { opacity: 0; scale: 1.7; }
  55% { opacity: 1; scale: 0.94; }
  100% { scale: 1; }
`

const burst = keyframes`
  0%, 35% { opacity: 0; scale: 0.3; }
  55% { opacity: 1; }
  100% { opacity: 0; scale: 1.1; }
`

const titleCss = css`
  position: relative;
  display: inline-block;
  color: ${colors.gold};
`

const struckCss = css`
  animation: ${strike} 0.6s ease-in both;

  &::before {
    content: '';
    position: absolute;
    z-index: -1;
    left: 50%;
    top: 50%;
    width: 16em;
    height: 3.6em;
    margin: -1.8em -8em;
    background: repeating-conic-gradient(${colors.gold} 0 7deg, transparent 7deg 20deg);
    mask: radial-gradient(closest-side, #000 30%, transparent);
    pointer-events: none;
    animation: ${burst} 1.8s ease-out both;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;

    &::before {
      content: none;
    }
  }
`
