import { css } from '@emotion/react'
import { LiveLogContainer } from '@gamepark/react-game'
import { FC } from 'react'
import canvas from '../images/table/canvas.jpg'
import { isTableCovered, stageDepth } from '../locator/TableLayout'
import { placeCss } from '../table/placeCss'
import { useTable } from '../table/useTable'

/** The last moves, for a few seconds: below the buttons of the table, as wide as it takes for most of them to fit on one line, or at the foot of a phone. A touch on a line, or on its cross, sends it away: around it, the touches go to the table */
export const LiveLog: FC = () => {
  const { rules, context, places } = useTable()
  const { xMin, xMax, yMax } = places.table
  // Nothing in front of what you are reading, nor of the steps of the tutorial
  if (rules.game.tutorial || isTableCovered(context)) return null
  // Room for a tavern with five players
  const height = places.isPortrait ? 24 : 34
  const width = places.isPortrait ? xMax - xMin - 9 : 51
  return (
    <div css={[placeCss({ x: xMax - width - 1, y: yMax - height - 1, width, height }), liveCss]}>
      <LiveLogContainer dismissible maxItemDisplayed={places.isPortrait ? 1 : 3} duration={places.isPortrait ? 4 : 8} css={places.isPortrait ? portraitCss : undefined} />
    </div>
  )
}

const liveCss = css`
  /* The titles have no paper of their own in the history */
  --log-title: url(${canvas}) center / cover;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  transform: translateZ(${stageDepth}em);
  pointer-events: none;
`

const portraitCss = css`
  font-size: 1.8em;
`
