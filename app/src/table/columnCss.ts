import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { pennantPoint } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { displayFont, steelCss } from '../theme/theme'

/** Opaque under the header, then the map shows through */
const getCloth = (top: string, bottom: string) =>
  `linear-gradient(${top} 4em, color-mix(in srgb, ${top} 60%, transparent) 4em, color-mix(in srgb, ${bottom} 60%, transparent))`

const pennantCss = (color: string) => css`
  background: ${getCloth(color, `color-mix(in srgb, ${color}, #000 38%)`)};
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - ${pennantPoint}em), 50% 100%, 0 calc(100% - ${pennantPoint}em));
  transition: height 0.2s;
`

/** Not a pennant: the heroes without a class and the distinctions do not belong to the lines */
const neutralCss = css`
  background: ${getCloth('#2d343b', '#171b20')};
  border-radius: 0.6em;
  box-shadow:
    0 0.4em 1em #000a,
    inset 0 0 0 0.2em #a58a5c;
  transition: height 0.2s;
`

/** A column of an army, on the table or in a window */
export const columnCss = (type: DwarfType) => (type === DwarfType.Neutral ? [steelCss, neutralCss] : pennantCss(armyClasses[type].color))

export const columnHeaderCss = css`
  box-sizing: border-box;
  width: 100%;
  height: 4em;
  border: 0;
  background: none;
  display: flex;
  align-items: center;
  padding: 0 1em;
  color: white;
  border-bottom: 0.2em solid #fff6;
  text-shadow: 0 0.1em 0.3em #000a;
  font-family: ${displayFont};
  font-weight: bold;

  > img {
    height: 3em;
  }

  > small {
    font-size: 2.3em;
    margin-left: 0.3em;
  }

  > b {
    font-size: 3em;
    margin-left: auto;
  }
`

export const narrowHeaderCss = css`
  padding: 0 0.5em;

  > img {
    height: 2.3em;
  }

  > small {
    font-size: 1.9em;
    margin-left: 0.15em;
  }

  > b {
    font-size: 2.5em;
  }
`
