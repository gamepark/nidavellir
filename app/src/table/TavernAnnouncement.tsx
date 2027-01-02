import { css, keyframes } from '@emotion/react'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getOpenTavern, isTavernHidden, stageDepth } from '../locator/TableLayout'
import { signs } from '../material/signs'
import { colors, displayFont, steelCss } from '../theme/theme'
import { tavernAnnouncement } from './announcement'
import { fitName } from './fitName'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** The next tavern opens: its sign and its name pass in the middle of the screen, before the coins are revealed */
export const TavernAnnouncement: FC = () => {
  const { context, places } = useTable()
  const open = getOpenTavern(context)
  // Nothing to announce when the page is loaded in the middle of a round
  const [last, setLast] = useState({ tavern: open, isShown: false })
  if (last.tavern !== open) setLast({ tavern: open, isShown: open !== undefined })
  if (!last.isShown || open === undefined || last.tavern !== open || isTavernHidden(open, context) || places.getTavern(open, context).isSignOnly) return null
  return <Announcement key={open} tavern={open} close={() => setLast({ tavern: open, isShown: false })} />
}

const Announcement: FC<{ tavern: Tavern; close: () => void }> = ({ tavern, close }) => {
  const { t } = useTranslation()
  const { places } = useTable()
  const { xMin, xMax, yMin, yMax } = places.table
  const width = Math.min(72, xMax - xMin)
  const height = places.isPortrait ? 11 : 16
  const name = t('log.tavern', { tavern: t(`tavern.${tavern}`) })
  return (
    <div css={[placeCss({ x: (xMin + xMax - width) / 2, y: (yMin + yMax - height) / 2, width, height }), steelCss, announcementCss]} onAnimationEnd={close}>
      <img src={signs[tavern]} alt="" />
      <span style={{ fontSize: `${fitName(name, width - height - 4, 5.6)}em` }}>{name}</span>
    </div>
  )
}

const pass = keyframes`
  0% { opacity: 0; scale: 0.9; }
  14%, 80% { opacity: 1; scale: 1; }
  100% { opacity: 0; scale: 1; }
`

const fade = keyframes`
  0%, 100% { opacity: 0; }
  14%, 80% { opacity: 1; }
`

const announcementCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.2em;
  transform: translateZ(${stageDepth}em);
  pointer-events: none;
  animation: ${pass} ${tavernAnnouncement}s ease-out both;

  @media (prefers-reduced-motion: reduce) {
    animation-name: ${fade};
  }

  > img {
    height: 116%;
    filter: drop-shadow(0 0.4em 0.6em ${colors.shadow});
  }

  > span {
    font-family: ${displayFont};
    font-weight: bold;
    line-height: 1;
    white-space: nowrap;
  }
`
