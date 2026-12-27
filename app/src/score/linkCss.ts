import { css } from '@emotion/react'
import { colors, displayFont } from '../theme/theme'

/** From a window of figures to the next one */
export const linkCss = css`
  width: 100%;
  padding: 0.7em;
  border: 0;
  background: #0b0e1599;
  color: ${colors.gold};
  font: bold 1.2em/1 ${displayFont};
  cursor: pointer;
`
