import { css } from '@emotion/react'
import { colors, displayFont, steelCss } from '../theme/theme'

/**
 * 1em is 1% of the height of the screen, or of the table for a panel: on a phone held sideways, a text must not follow it that far.
 * The panels of a vertical screen are narrow: they set --text to make every text smaller
 */
export const textCss = css`
  margin: 0;
  font-size: max(calc(2.4em * var(--text, 1)), 12px);
  line-height: 1.35;

  > strong {
    color: ${colors.gold};
  }
`

export const titleCss = css`
  margin: 0;
  font: bold max(calc(4.2em * var(--text, 1)), 19px) / 1.05 ${displayFont};
  color: ${colors.text};
`

export const smallTitleCss = css`
  margin: 0;
  font: bold max(calc(2.9em * var(--text, 1)), 14px) / 1.05 ${displayFont};
  color: ${colors.text};
`

/** The decision of the moment */
export const goldButtonCss = css`
  && {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    min-height: 2.3em;
    padding: 0.3em 1em;
    border: 0;
    border-radius: 0.2em;
    background: linear-gradient(#ffd982, #e2a42c);
    box-shadow: 0 0.1em 0.3em #000a;
    color: #1d1506;
    font: bold max(calc(2.8em * var(--text, 1)), 14px) / 1.1 ${displayFont};
    cursor: pointer;

    &:hover:not(:disabled),
    &:focus-visible {
      background: linear-gradient(#ffe6a8, #f0b532);
      color: #1d1506;
    }

    &:disabled {
      opacity: 0.45;
      filter: grayscale(0.7);
      cursor: default;
    }
  }
`

/** What does not play now: to keep, to go back */
export const plainButtonCss = css`
  && {
    ${steelCss};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.3em;
    padding: 0.3em 1em;
    border: 0;
    border-radius: 0.2em;
    font: bold max(calc(2.5em * var(--text, 1)), 13px) / 1.1 ${displayFont};
    cursor: pointer;

    &:hover {
      background: linear-gradient(#3d4650, #242a31);
    }
  }
`

export const classButtonCss = (color: string) => css`
  && {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    min-height: 2.4em;
    padding: 0.3em 0.7em;
    border: 0;
    border-radius: 0.2em;
    outline: 0.12em solid ${colors.playable};
    background: ${color};
    color: white;
    font: bold max(calc(2.3em * var(--text, 1)), 12px) / 1.1 ${displayFont};
    white-space: nowrap;
    cursor: pointer;

    &:hover,
    &:focus-visible {
      background: ${color};
      color: white;
      filter: brightness(1.25);
    }

    > img {
      height: 1.6em;
      filter: brightness(0) invert(1);
    }
  }
`

export const actionsCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1.4em;
`

/** Cards on centered lines */
export const cardsCss = (gap = 1.4) => css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${gap}em;
`
