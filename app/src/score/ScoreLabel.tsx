import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import Images from '../images/Images'
import { armyClasses } from './armyClasses'

/** What a line of the score counts: a class of the army, or the coins */
export const ScoreLabel: FC<{ type?: DwarfType }> = ({ type }) => {
  const { t } = useTranslation()
  return (
    <span css={labelCss}>
      {type === undefined ? (
        <img src={Images.Gold5} alt="" css={coinCss} />
      ) : (
        <span css={iconCss} style={{ background: armyClasses[type].color }}>
          <img src={armyClasses[type].icon} alt="" css={type !== DwarfType.Neutral && whiteCss} />
        </span>
      )}
      {type === undefined ? t('scoring.coins') : t(`dwarf-card.class.${type}`)}
    </span>
  )
}

const labelCss = css`
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  text-align: left;
`

const iconCss = css`
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.7em;
  height: 1.7em;
  border-radius: 0.2em;

  > img {
    height: 1.3em;
  }
`

const coinCss = css`
  flex: none;
  width: 1.7em;
  height: 1.7em;
  border-radius: 50%;
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`
