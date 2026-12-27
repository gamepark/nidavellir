import { css } from '@emotion/react'
import { BottomBarNavigation, GameProvider } from '@gamepark/react-game'
import { ComponentProps } from 'react'
import night from '../images/table/night.jpg'
import stone from '../images/table/stone.jpg'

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

/** The corners of the screen: as dark as the header */
const cornerCss = css`
  background: #14171b;
  box-shadow: none;
  border-radius: 0;
`

export const theme: ComponentProps<typeof GameProvider>['theme'] = {
  root: { background: { image: night, overlay: '' } },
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
  dialog: {
    backgroundColor: '#242a31',
    color: colors.text,
    container: css`
      background:
        url(${stone}),
        linear-gradient(#3d454e, #2b3138 30%, #23282e);
      background-blend-mode: soft-light;
      border-radius: 0.6em;
      box-shadow:
        0 0 0 0.1em #a58a5c,
        0 0.6em 2em #000c;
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
      border-top-color: #a58a5c80;
      background: #14171b80;

      && > button {
        min-height: 2.6em;
        padding: 0.3em 1.1em;
        border: 0.1em solid #a58a5c;
        border-radius: 0.3em;
        ${steelCss};

        &:hover:not(:disabled) {
          background: #4a535d;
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
      background:
        url(${stone}),
        linear-gradient(#343b43, #171a1f);
      background-blend-mode: soft-light;
      box-shadow: 0 0.3em 1em #0009;
      color: ${colors.text};
      font-family: ${displayFont};
      font-weight: bold;
    `
  }
}
