import { css } from '@emotion/react'
import { displayFont } from '../theme/theme'

/** The buttons that lie on the table: under a card to take, or on a column where a card goes */
export const takeButtonCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  border-radius: 0.5em;
  background: linear-gradient(#ffd982, #e2a42c);
  box-shadow: 0 0.3em 0.8em #000a;
  color: #1d1506;
  transform: translateZ(1em);
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: linear-gradient(#ffe6a8, #f0b532);
    color: #1d1506;
  }

  > span {
    font: bold 2.7em/1 ${displayFont};
    white-space: nowrap;
  }
`

export const narrowTakeButtonCss = css`
  > span {
    font-size: 2.2em;
  }
`
