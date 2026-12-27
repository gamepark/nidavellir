import { css } from '@emotion/react'

export const colors = {
  text: '#f0ede5',
  gold: '#ffd15c',
  playable: '#f0b532'
}

export const displayFont = "'Norse', serif"

/** The dark steel of the panels and buttons */
export const steelCss = css`
  background: linear-gradient(#2d343bf2, #171b20f2);
  color: ${colors.text};
  box-shadow:
    0 0.4em 1em #000a,
    inset 0 0 0 0.1em #a58a5c55;
`
