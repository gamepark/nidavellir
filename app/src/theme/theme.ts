import { css } from '@emotion/react'
import { GameProvider } from '@gamepark/react-game'
import { ComponentProps } from 'react'
import canvas from '../images/table/canvas.jpg'
import map from '../images/table/map.jpg'
import { DialogBackButton } from './DialogBackButton'
import { DialogCloseButton } from './DialogCloseButton'
import { PageNavigation } from './PageNavigation'
import { portraitHelpCss } from './helpHeaderCss'
import { colors, displayFont, plateCss, steelCss } from './style'

export * from './style'

/** The slate of the rulebook, engraved with the map of the kingdom */
export const slateCss = css`
  background:
    url(${map}) 60% 30% / cover no-repeat,
    linear-gradient(100deg, #2b3140, #454c5e);
  background-blend-mode: multiply;
  color: ${colors.text};
`

/** The buttons in the corners of the screen: only the corner on the side of the table is round, as the framework does */
const cornerCss = css`
  background: #353d4c;
  box-shadow: none;
`

/** The panels on both sides of the screen are pages of the canvas of the camp, edged with gold */
const pageCss = css`
  background: linear-gradient(#e9d6a81a, #0002), url(${canvas}) center / cover;
  color: ${colors.ink};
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
  // The history is a book: pages of the canvas of the camp, under tabs of steel
  journal: {
    panel: css`
      --gp-on-surface: ${colors.ink};
      box-shadow:
        0 0 2em #000c,
        inset -0.12em 0 ${colors.bronze};
      align-items: flex-end;

      /* The five cards of a tavern and its bids on the same line: nothing needs more */
      @media (orientation: landscape) {
        width: max(18.2em, 364px);
      }
    `,
    tab: css`
      ${steelCss};
      height: auto;
      min-height: 2.2em;
      border: 0;
      border-radius: 0;
      font: bold 1em ${displayFont};
      color: #b9bec4;
    `,
    tabSelected: css`
      box-shadow: inset 0 -0.15em ${colors.gold};
      color: ${colors.gold};
    `,
    historyEntry: css`
      @media (orientation: landscape) {
        font-size: max(1.3em, 13px);
      }
    `,
    // Like the other plates of steel, with a golden edge
    bottomButton: css`
      ${plateCss};
      border-radius: 50%;
      background: linear-gradient(#4a545f, #14181d) padding-box, linear-gradient(135deg, ${colors.lightGold}, ${colors.darkGold}) border-box;
    `,
    dismissButton: css`
      background: linear-gradient(#4a545f, #14181d);
      color: #ffe08a;
      box-shadow:
        0 0 0 0.08em ${colors.darkGold},
        0 0.15em 0.35em ${colors.shadow};
    `,
    chatBar: css`
      ${steelCss};
    `
  },
  menu: {
    // Shared with the journal
    panel: css`
      ${pageCss};
      align-items: stretch;
      box-shadow:
        0 0 2em #000c,
        inset 0.12em -0.12em ${colors.bronze};

      > h2 {
        margin: 0 1.9em 0.55em 0;
        font: bold 1.5em / 1.2 ${displayFont};
        color: #5a3a14;
        text-align: right;
      }
    `,
    // The color is left to the framework: it tells what is disabled, and what cannot be undone
    button: css`
      padding: 0.35em 0.7em 0.35em 2.55em;
      font: bold 1.25em / 1.1 ${displayFont};
      border: 0;
      border-radius: 0;
      background: linear-gradient(#2d343b, #171b20);
      box-shadow:
        0 0.12em 0.35em #5a3a14a0,
        inset 0 0 0 0.06em #a58a5c99;
      text-align: left;

      &:focus-visible,
      &:hover:not(:disabled) {
        background: linear-gradient(#434d57, #262c33);
        box-shadow:
          0 0.12em 0.35em #5a3a14a0,
          inset 0 0 0 0.06em ${colors.gold};
      }

      &:disabled {
        background: linear-gradient(#2d343b, #171b20);
        opacity: 0.8;
      }

      /* Fits on one line of a phone */
      @media (orientation: portrait) {
        font-size: min(1.1em, 5.8vw);
      }

      /* The icons in a column, before the text */
      > svg {
        width: 1.25em;
        margin: 0 0.6em 0 -1.85em;
        fill: currentColor;
      }

      /* A button without an icon, in the dialogs */
      &:not(:has(> svg)) {
        padding-left: 0.7em;
      }
    `,
    mainButton: cornerCss,
    popButton: css`
      ${cornerCss};
      color: ${colors.text};
    `
  },
  result: {
    header: css`
      font-family: ${displayFont};
      font-size: 1.6em;
      /* On both sides, for a centered title to stay beside the cross */
      padding-inline: max(min(6dvh, 11dvw), 40px);
    `,
    table: css`
      @media (orientation: landscape) {
        > div {
          padding-block: 0.25em;
        }
      }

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

      /* On a phone, a panel that comes up from the bottom: nothing is chipped, and its two upper corners are round, like the framework makes them */
      @media (orientation: portrait) {
        clip-path: none;
        overflow: hidden;
      }
    `,
    // The same width whether the complete rule is open or not, and narrower without a picture. The picture leaves room for the bar below it, even more on a phone held sideways
    helpLayout: css`
      width: 80dvw;

      /* A window of the game has its own size and margins */
      &&&:has([data-window]) {
        width: auto;
        padding: 0;
      }

      &:has(> :only-child) {
        width: 60dvw;
      }

      @media (orientation: portrait) {
        &,
        &:has(> :only-child) {
          /* The panel is as wide as the screen: the same margin on both sides */
          width: auto;
          /* The title comes first, from side to side (see portraitHelpCss) */
          padding-top: 0;
        }
      }

      @media (orientation: landscape) {
        > :first-child:not(:only-child) {
          zoom: 0.95;
        }
      }

      @media (orientation: landscape) and (max-height: 500px) {
        > :first-child:not(:only-child) {
          zoom: 0.87;
        }
      }
    `,
    content: css`
      ${portraitHelpCss};

      &&:has(> [data-window]) {
        margin: 0;
        padding: 0;
        max-width: inherit;
        max-height: inherit;
        font-size: 1em;
      }
    `,
    /* Beside the cross */
    title: css`
      font-family: ${displayFont};
      padding-right: max(min(6dvh, 11dvw), 44px);
    `,
    // The bubbles of the tutorial too: plates of steel, like the other buttons
    buttons: css`
      ${steelCss};
      border: 0;
      border-radius: 0;
      font-family: ${displayFont};
      font-weight: bold;

      &:hover:not(:disabled),
      &:focus-visible {
        background: linear-gradient(#434d57, #262c33);
        color: ${colors.text};
      }
    `,
    navigation: PageNavigation,
    closeButton: DialogCloseButton,
    backButton: DialogBackButton
  },
  tutorial: {
    // For a finger: the buttons are touched beyond their edges, and the two at the bottom have the same size
    content: css`
      @media (orientation: portrait) {
        button::after {
          content: '';
          position: absolute;
          inset: -14px -8px;
        }

        > p button {
          position: relative;
          justify-content: center;
          min-width: 42%;
        }
      }
    `
  },
  header: {
    // There is only one button at a time: on a phone, the whole bar plays it, except under the buttons of the journal and of the menu
    buttons: css`
      @media (orientation: portrait) {
        &:not(:disabled)::after {
          content: '';
          position: absolute;
          inset: 0;
        }
      }
    `,
    bar: css`
      background: linear-gradient(#2c3342, #141821);
      box-shadow: 0 0.3em 1em #0009;
      color: ${colors.text};
      font-family: ${displayFont};
      font-weight: bold;
    `
  }
}
