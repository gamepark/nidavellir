import { css } from '@emotion/react'
import { GameProvider } from '@gamepark/react-game'
import { ComponentProps } from 'react'
import map from '../images/table/map.jpg'
import { DialogCloseButton } from './DialogCloseButton'
import { PageNavigation } from './PageNavigation'
import { colors, displayFont } from './style'

export * from './style'

/** The slate of the rulebook, engraved with the map of the kingdom */
export const slateCss = css`
  background:
    url(${map}) 60% 30% / cover no-repeat,
    linear-gradient(100deg, #2b3140, #454c5e);
  background-blend-mode: multiply;
  color: ${colors.text};
`

/** The buttons in the corners of the screen: round, inside the header */
const cornerCss = css`
  margin: 0.25em;
  width: 2em;
  height: 2em;
  padding: 0;
  border-radius: 50%;
  background: #353d4c;
  box-shadow: 0 0.06em 0.15em #0009;

  /* A finger can also touch around */
  &::before {
    content: '';
    position: absolute;
    inset: -0.25em;
  }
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
      margin: 0.35em;
      width: 1.8em;
      height: 1.8em;
      color: ${colors.text};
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
      box-shadow: inset 0 0 0 0.1em #ffffff1f;
      border-radius: 0;
      clip-path: polygon(0 0, 7em 0, 7.7em 1.3em, 8em 0, 100% 0, 100% calc(100% - 3em), calc(100% - 1em) 100%, 0 100%, 0 42%, 1.6em 41.4%, 0 40.6%);
    `,
    // The same width whether the complete rule is open or not, and narrower without a picture. On a phone held sideways, the picture leaves room for the bar below it
    helpLayout: css`
      width: 80dvw;

      &:has(> :only-child) {
        width: 60dvw;
      }

      @media (orientation: portrait) {
        &,
        &:has(> :only-child) {
          width: 90dvw;
        }
      }

      @media (orientation: landscape) and (max-height: 500px) {
        > :first-child {
          zoom: 0.87;
        }
      }
    `,
    navigation: PageNavigation,
    closeButton: DialogCloseButton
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
