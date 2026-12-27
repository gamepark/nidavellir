import { css } from '@emotion/react'

/** A button that is only its plate, in a place of its size */
export const runeButtonCss = css`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  filter: drop-shadow(0 0.4em 0.5em #000c);

  &:hover,
  &:focus-visible {
    filter: brightness(1.35) drop-shadow(0 0 0.8em #ffd15cc0);
  }

  > svg {
    width: 100%;
    height: 100%;
  }
`
