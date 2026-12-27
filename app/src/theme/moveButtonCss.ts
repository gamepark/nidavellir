import { css } from '@emotion/react'
import { displayFont, plateCss } from './theme'

/** The buttons that play a move from a help dialog */
export const moveButtonCss = css`
  ${plateCss};
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5em;
  min-height: 2.6em;
  padding: 0.4em 1.1em;
  font-family: ${displayFont};
  font-size: 1.1em;
  font-weight: bold;
  text-align: left;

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

/** The decision of the moment */
export const recruitButtonCss = css`
  ${plateCss};
  display: inline-flex;
  align-items: center;
  min-height: 2.6em;
  padding: 0.5em 1.1em;
  font: bold 1.15em/1.1 ${displayFont};
`
