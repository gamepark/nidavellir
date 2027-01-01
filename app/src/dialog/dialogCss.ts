import { css } from '@emotion/react'
import { colors, displayFont, plateCss, steelCss } from '../theme/theme'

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
    ${plateCss};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    min-height: 2.3em;
    padding: 0.3em 1.1em;
    font: bold max(calc(2.8em * var(--text, 1)), 14px) / 1.1 ${displayFont};

    &:disabled {
      opacity: 0.5;
      filter: grayscale(0.8);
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

/** One of the classes: shorter, there are two of them under each mercenary */
export const classButtonCss = css`
  && {
    gap: 0.5em;
    min-height: max(2.3em, 34px);
    padding: 0.3em 0.75em 0.3em 0.6em;
    font-size: max(calc(2.3em * var(--text, 1)), 12px);
    white-space: nowrap;
  }
`

/** The buttons under a question: they all have the size of the largest */
export const actionsCss = css`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  width: max-content;
  max-width: 100%;
  margin-inline: auto;
  gap: 1.4em;
`

/** Cards on centered lines */
export const cardsCss = (gap = 1.4) => css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${gap}em;
`
