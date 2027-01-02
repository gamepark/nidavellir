import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { FC } from 'react'
import { armyClasses } from '../score/armyClasses'

type ColumnHeaderProps = { type: DwarfType; ranks: number; points: number; isNarrow: boolean }

/** At the top of a column: its class, its ranks and its points */
export const ColumnHeader: FC<ColumnHeaderProps> = ({ type, ranks, points, isNarrow }) => (
  <>
    <img src={armyClasses[type].icon} alt="" css={type !== DwarfType.Neutral && whiteCss} />
    {type !== DwarfType.Neutral && <small css={ranks > 9 && isNarrow && longCountCss}>×{ranks}</small>}
    <b>{points}</b>
  </>
)

/** Two digits, next to a score that may have three */
const longCountCss = css`
  && {
    font-size: 1.5em;
    margin-left: 0;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`
