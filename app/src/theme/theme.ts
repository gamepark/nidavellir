import { css } from '@emotion/react'
import { BottomBarNavigation, GameProvider } from '@gamepark/react-game'
import { ComponentProps } from 'react'
import map from '../images/table/map.jpg'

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

/** The slate of the rulebook, engraved with the map of the kingdom */
export const slateCss = css`
  background:
    url(${map}) 60% 30% / cover no-repeat,
    linear-gradient(100deg, #2b3140, #454c5e);
  background-blend-mode: multiply;
  color: ${colors.text};
`

/** The light on the edges of a cut stone */
export const bevelCss = css`
  box-shadow:
    inset 0.15em 0.15em 0 #ffffff40,
    inset -0.15em -0.15em 0 #0007;
`

/** The corners of the screen: as dark as the header */
const cornerCss = css`
  background: #14171b;
  box-shadow: none;
  border-radius: 0;
`

export const theme: ComponentProps<typeof GameProvider>['theme'] = {
  // The same map for the table: greyer than the cards, which are black and white
  root: { background: { image: map, overlay: '#5a637459' } },
  dropArea: { backgroundColor: '#ffd15c66' },
  palette: {
    primary: '#1c2026',
    primaryHover: '#343b43',
    primaryActive: '#4a535d',
    primaryLight: '#343b43',
    primaryLighter: '#4a535d',
    surface: '#242a31',
    onSurface: colors.text,
    onSurfaceFocus: '#ffffff1c',
    onSurfaceActive: '#ffffff30',
    danger: '#e8705c',
    dangerHover: '#e8705c26',
    dangerActive: '#e8705c40',
    disabled: '#8d979f'
  },
  menu: {
    mainButton: cornerCss,
    popButton: css`
      ${cornerCss};
      color: ${colors.text};
    `
  },
  // On a computer, up to the players: they stay in sight while the history is read
  journal: {
    panel: css`
      @media (pointer: fine) and (min-aspect-ratio: 3/2) {
        width: 46dvw;
      }
    `,
    historyEntry: css`
      @media (pointer: fine) and (min-aspect-ratio: 3/2) {
        font-size: 1.2em;
      }
    `
  },
  result: {
    header: css`
      font-family: ${displayFont};
      font-size: 1.6em;
    `,
    table: css`
      /* The whole count fits in the height of a phone */
      @media (orientation: landscape) and (max-height: 500px) {
        > div {
          padding-block: 0.3em;
        }
      }
      /* And five players in its width */
      @media (orientation: portrait) {
        font-size: 0.84em;

        > div {
          padding-inline: 0.25em;
        }
      }
    `
  },
  dialog: {
    backgroundColor: '#2b3140',
    color: colors.text,
    container: css`
      ${slateCss};
      ${bevelCss};
      border-radius: 0;
      clip-path: polygon(0 0, 7em 0, 7.7em 1.3em, 8em 0, 100% 0, 100% calc(100% - 3em), calc(100% - 1em) 100%, 0 100%, 0 42%, 1.6em 41.4%, 0 40.6%);
    `,
    // On a phone held sideways, the picture leaves room for the bar below it
    helpLayout: css`
      @media (orientation: landscape) and (max-height: 500px) {
        > :first-child {
          zoom: 0.87;
        }
      }
    `,
    navigation: BottomBarNavigation,
    // Its colors come from the primary color, too dark to be read here
    navigationCss: css`
      flex-shrink: 0;
      padding: 0.5em 0.8em;
      border-top-color: #ffffff26;
      background: #0b0e1580;

      && > button {
        min-height: 2.6em;
        padding: 0.3em 1.1em;
        border: 0;
        border-radius: 0;
        background: #4a5163;
        color: ${colors.text};
        ${bevelCss};

        &:hover:not(:disabled) {
          background: #5d667a;
        }

        /* Large enough for a finger, even on a phone held sideways */
        @media (pointer: coarse) {
          min-height: 38px;
          padding: 0.3em 0.7em;
          font-size: max(0.78em, 14px);
        }
      }

      && > div {
        white-space: nowrap;
      }

      && > div > div > div {
        background: ${colors.gold};
      }
    `
  },
  header: {
    bar: css`
      background: linear-gradient(#2c3342, #141821);
      box-shadow: 0 0.3em 1em #0009;
      color: ${colors.text};
      font-family: ${displayFont};
      font-weight: bold;
    `
  }
}
