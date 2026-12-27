import { css } from '@emotion/react'

/** About how much a piece grows when it stops in the middle of the screen */
const growth = 2.5

/**
 * Safari draws a piece once, at its size on the table, then only stretches this image while the piece grows: it is blurred.
 * Its front is drawn larger from the start, and shown at the same size as before. The same goes for a card that lies large on the table
 */
export const sharpCss = css`
  > * > * > div:first-of-type {
    font-size: ${growth}em;
    scale: ${1 / growth};
    transform-origin: 0 0;
  }
`
