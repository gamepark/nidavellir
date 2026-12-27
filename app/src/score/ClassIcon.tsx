import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { FC } from 'react'
import { armyClasses } from './armyClasses'

/** The icon of a class on its color, before the text of a button */
export const ClassIcon: FC<{ type: DwarfType }> = ({ type }) => (
  <span css={squareCss} style={{ background: armyClasses[type].color }}>
    <img src={armyClasses[type].icon} alt="" css={type !== DwarfType.Neutral && whiteCss} />
  </span>
)

const squareCss = css`
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.5em;
  height: 1.5em;
  box-shadow: 0 0 0 0.06em #0d1013;

  > img {
    height: 1.1em;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`
