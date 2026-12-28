import { css, keyframes } from '@emotion/react'
import { FC } from 'react'
import { getPlaces } from '../locator/TableLayout'
import { signs } from '../material/signs'
import { getWholeScreen, placeCss } from '../table/placeCss'
import { useTable } from '../table/useTable'
import { litCss, useTutorialLight, veilDepth } from './useTutorialLight'

/** While a step of the tutorial shows some pieces, the rest of the table darkens like the other pieces do */
export const TutorialVeil: FC = () => {
  const { context } = useTable()
  const light = useTutorialLight()
  if (!light) return null
  return (
    <>
      <div css={[placeCss(getWholeScreen()), veilCss]} />
      {/* The signs are places of the framework, under the veil: their picture comes above it */}
      {light.signs.map((tavern) => {
        const { sign, isHidden } = getPlaces().getTavern(tavern, context)
        return isHidden ? null : <div key={tavern} css={[placeCss(sign), litCss, signCss]} style={{ backgroundImage: `url(${signs[tavern]})` }} />
      })}
    </>
  )
}

const fadeIn = keyframes`
  from { opacity: 0; }
`

/** As dark as the pieces the framework darkens */
const veilCss = css`
  translate: 0 0 ${veilDepth}em;
  background: #00000080;
  pointer-events: none;
  animation: ${fadeIn} 0.2s;
`

const signCss = css`
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  pointer-events: none;
`
