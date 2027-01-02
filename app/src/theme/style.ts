import { css } from '@emotion/react'

export const colors = {
  text: '#f0ede5',
  gold: '#ffd15c',
  lightGold: '#ffe3a0',
  darkGold: '#c08f3a',
  bronze: '#a58a5c',
  ink: '#2b1c12',
  shadow: '#000a',
  playable: '#f0b532'
}

export const displayFont = "'Norse', serif"

const goldEdge = 'linear-gradient(135deg, #ffe3a0, #c08f3a 45%, #f3cd77 70%, #8a6428)'
/** Two rivets, at both ends */
const rivet = (side: 'left' | 'right') => `radial-gradient(circle at ${side} 0.42em top 50%, ${colors.lightGold} 0 0.05em, ${colors.darkGold} 0.09em, #0d1013 0.12em 0.15em, transparent 0.16em)`

/** What you can play: a plate of steel with a golden edge and rivets, like the ones above the columns (see RunePlate). Everything is in em: it goes on the element that has the size of the text */
export const plateCss = css`
  box-sizing: border-box;
  border: 0.1em solid transparent;
  border-radius: 0.12em;
  background:
    ${rivet('left')} padding-box,
    ${rivet('right')} padding-box,
    linear-gradient(#4a545f, #2b333b 40%, #14181d) padding-box,
    ${goldEdge} border-box;
  box-shadow:
    0 0.12em 0.35em #000b,
    inset 0 0 0 0.05em #0d1013;
  color: #ffe08a;
  text-shadow: 0 0.06em 0.05em #05070a;
  cursor: pointer;

  &:hover:not(:disabled),
  &:focus-visible {
    background:
      ${rivet('left')} padding-box,
      ${rivet('right')} padding-box,
      linear-gradient(#66727f, #3c4650 40%, #20262d) padding-box,
      ${goldEdge} border-box;
    box-shadow:
      0 0 0.5em #ffd15c90,
      inset 0 0 0 0.05em #0d1013;
    color: #fff0c4;
  }
`

/** The dark steel of the panels and buttons */
export const steelCss = css`
  background: linear-gradient(#2d343bf2, #171b20f2);
  color: ${colors.text};
  box-shadow:
    0 0.4em 1em ${colors.shadow},
    inset 0 0 0 0.1em #a58a5c55;
`
