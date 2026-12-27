import { css } from '@emotion/react'
import { displayFont } from './theme'

/** The buttons that play a move from a help dialog: gold, like everything you can play */
export const moveButtonCss = css`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.6em;
  padding: 0.4em 0.9em;
  border: 0;
  border-radius: 0.3em;
  background: linear-gradient(#ffd982, #e2a42c);
  box-shadow: 0 0.15em 0.4em #0009;
  color: #1d1506;
  font-family: ${displayFont};
  font-size: 1.1em;
  font-weight: bold;
  text-align: left;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: linear-gradient(#ffe6a8, #f0b532);
    color: #1d1506;
  }

  &:active {
    background: #e2a42c;
  }

  &:disabled {
    filter: grayscale(0.7);
    cursor: default;
  }
`

export const moveButtonIconCss = (icon: string) => css`
  flex: none;
  width: 1.4em;
  height: 1.4em;
  background: url(${icon}) center / contain no-repeat;
`

/** The decision of the moment: an arrow of gold */
export const recruitButtonCss = css`
  display: inline-flex;
  align-items: center;
  min-height: 2.6em;
  padding: 0.5em 1.6em 0.5em 0.9em;
  border: 0;
  background: linear-gradient(#f9d777, #d3951a);
  clip-path: polygon(0 0, calc(100% - 0.8em) 0, 100% 50%, calc(100% - 0.8em) 100%, 0 100%);
  color: #17120a;
  font: bold 1.15em/1.1 ${displayFont};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: linear-gradient(#ffe6a8, #e2a92b);
    color: #17120a;
  }
`
