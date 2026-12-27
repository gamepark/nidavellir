import { css } from '@emotion/react'
import { displayFont, plateCss } from '../theme/theme'

/** The buttons that lie on the table, under a card to take: the plate is on the text, that gives its size to everything */
export const takeButtonCss = css`
  display: flex;
  padding: 0;
  border: 0;
  background: none;
  transform: translateZ(1em);
  cursor: pointer;

  > span {
    ${plateCss};
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: stretch;
    font: bold 2.7em/1 ${displayFont};
    white-space: nowrap;
  }
`

export const narrowTakeButtonCss = css`
  > span {
    font-size: 2.2em;
  }
`
