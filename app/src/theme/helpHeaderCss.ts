import { css } from '@emotion/react'
import { colors } from './style'

/**
 * The text of a help dialog on a vertical screen: its title is a header above the picture, from side to side, and stays there while the rest scrolls.
 * The text leaves its own box for that: the title and the picture are placed together, in the column of the dialog (see helpLayout)
 */
export const portraitHelpCss = css`
  @media (orientation: portrait) {
    && {
      display: contents;
    }

    > :not(h2) {
      box-sizing: border-box;
      width: 100%;
      margin-block: 0;
    }

    > h2 {
      order: -1;
      position: sticky;
      top: 0;
      z-index: 2;
      box-sizing: border-box;
      align-self: stretch;
      min-height: max(2.1em, 50px);
      /* Over the margins of the dialog, which has a smaller text */
      margin: 0 calc(-1.5em / 3.6);
      /* Between the arrow and the cross */
      padding: 0.3em max(11dvw, 48px);
      border-bottom: 1px solid ${colors.gold};
      background: linear-gradient(#2c3342, #141821);
      font-size: 1.5em;
      line-height: 1.1;
    }
  }
`
