import { css } from '@emotion/react'
import canvas from '../images/table/canvas.jpg'
import wood from '../images/table/wood.jpg'
import { colors } from '../theme/style'

export const ink = '#2b1c12'

/** One line of the book, on its own strip of paper. The end of the line belongs to the picture of the card (see LogArt) */
export const lineLogCss = css`
  position: relative;
  min-height: 3.9em;
  padding: 0.5em 0.8em 0.5em 0.6em;
  overflow: hidden;
  border-radius: 0.2em;
  background: linear-gradient(#fff6dcb8, #fff6dcb8), url(${canvas}) center / cover;
  box-shadow:
    0 0.12em 0.3em #5a3a1466,
    inset 0 0 0 0.06em #8a642866;
  color: ${ink};

  > div:last-child {
    flex: 1;
    min-width: 0;
  }

  /* The avatar */
  > div:first-of-type:not(:last-child) > * {
    margin-right: 0.6em;
    border-radius: 50%;
    box-shadow: 0 0 0 0.12em ${colors.darkGold};
  }
`

/** What follows from the line above: smaller, and set back */
export const subLogCss = css`
  width: calc(100% - 2em);
  min-height: 3em;
  margin-left: 2em;
`

/** A new round, or the end of an age: a title written on the page itself. The live log, on the table, brings its own paper */
export const roundLogCss = css`
  min-height: 0;
  padding: 0.7em 0.8em;
  background: var(--log-title, none);
  box-shadow: none;
  color: #5a3a14;
`

/** A tavern: a plank, where the sign hangs */
export const tavernLogCss = css`
  margin-top: 0.8em;
  background: url(${wood}) center / cover;
  box-shadow:
    0 0.3em 0.7em #0008,
    inset 0 0 0 0.12em ${colors.ink},
    inset 0 0 1.5em #1a0f08b0;
  color: #fff;
  text-shadow: 0 0.06em 0.2em #000;

  /* The sign goes over the edge of the plank: the live log would cut it */
  && {
    overflow: visible;
  }
`

/** The power of an Ase only serves once: it takes more room than the other lines, on the picture of the Ase */
export const powerLogCss = css`
  min-height: 6em;
  background: #1a222b;
  box-shadow:
    0 0.2em 0.5em #000b,
    inset 0 0 0 0.12em ${colors.darkGold};
  color: #fff;

  /* Above the picture */
  > div:first-of-type:not(:last-child) {
    z-index: 1;
  }
`
