import { css, keyframes } from '@emotion/react'
import { taverns } from '@gamepark/nidavellir/material/Tavern'
import { FC } from 'react'
import { isTavernHidden } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** The light of the taverns behind their signs: it follows the one that opens, and trembles like a fire */
export const Candlelight: FC = () => {
  const { context, places } = useTable()
  return (
    <>
      {taverns.filter((tavern) => !isTavernHidden(tavern, context)).map((tavern) => {
        const { area, sign, isBehind } = places.getTavern(tavern, context)
        const x = area.x + area.width / 2
        const width = Math.max(area.width * 1.25, 40)
        const height = places.isPortrait ? area.height * 1.9 : 56
        const y = places.isPortrait ? area.y - area.height * 0.45 : sign.y - 8
        return (
          <div key={tavern} css={[placeCss({ x: x - width / 2, y, width, height }), lightCss, isBehind && farCss]} style={{ animationDelay: `${-tavern * 1.7}s` }} />
        )
      })}
    </>
  )
}

const flicker = keyframes`
  0%, 100% { opacity: 0.75; }
  18% { opacity: 0.95; }
  31% { opacity: 0.7; }
  52% { opacity: 1; }
  74% { opacity: 0.8; }
`

const lightCss = css`
  background: radial-gradient(closest-side, #e0802a70, #b8621d38 55%, transparent);
  pointer-events: none;
  animation: ${flicker} 5s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const farCss = css`
  filter: brightness(0.6);
`
