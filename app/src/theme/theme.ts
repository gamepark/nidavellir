import { css } from '@emotion/react'
import { GameProvider } from '@gamepark/react-game'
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
