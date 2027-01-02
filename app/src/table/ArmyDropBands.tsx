import { useDndContext } from '@dnd-kit/core'
import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { Location } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { armyClasses } from '../score/armyClasses'
import { ClassIcon } from '../score/ClassIcon'
import { displayFont } from '../theme/theme'
import { placeCss } from './placeCss'
import { getColumnOf, useDropBands } from './useDropBands'

/** On a vertical screen, while you drag a card: a light where to drop it, with the color and the name of the class. It has no frame, and the army shows through */
export const ArmyDropBands: FC = () => {
  const { t } = useTranslation()
  const { over } = useDndContext()
  const bands = useDropBands()
  const location = over?.data.current as Location | undefined
  return bands.map(({ type, rect }) => (
    <div key={type} css={[placeCss(rect), bandCss(armyClasses[type].color), bands.length > 1 && narrowCss, location && getColumnOf(location) === type && overCss]}>
      <b>
        <ClassIcon type={type} />
        {t(type === DwarfType.Neutral ? 'rule.card.moves.command-zone' : `dwarf-card.class.${type}`)}
      </b>
    </div>
  ))
}

const bandCss = (color: string) => css`
  pointer-events: none;
  transform: translateZ(14em);
  display: flex;
  align-items: center;
  justify-content: center;

  /* The light comes from the bottom of the screen, and fades out at the top */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(closest-side, #0c0f16b3, transparent), linear-gradient(to top, ${color}, ${color}99 45%, transparent);
    opacity: 0.75;
    transition: opacity 0.15s;
  }

  > b {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.35em;
    color: white;
    font: bold 3.6em / 1 ${displayFont};
    text-shadow: 0 0.05em 0.2em #000;
    white-space: nowrap;
    transition: scale 0.15s;
  }
`

/** Two bands side by side: the longest names hold in theirs */
const narrowCss = css`
  > b {
    font-size: 3.1em;
  }
`

const overCss = css`
  &::before {
    opacity: 1;
  }

  > b {
    color: #ffe9a8;
    scale: 1.12;
  }
`
