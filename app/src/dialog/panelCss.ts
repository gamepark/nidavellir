import { css } from '@emotion/react'
import { colors, slateCss } from '../theme/theme'

/** A question that covers a part of the table */
export const panelCss = css`
  ${slateCss};
  border-radius: 0.6em;
  box-shadow:
    0 0.6em 2em #000c,
    inset 0 0 0 0.15em ${colors.playable}80;
`

/** There is less room on a vertical screen */
export const panelTextCss = css`
  --text: 0.8;
`
