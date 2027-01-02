import { css } from '@emotion/react'
import { CardId, isGiant } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { FC } from 'react'
import force from '../../images/tokens/force.png'
import power from '../../images/tokens/power.png'
import { armyClasses } from '../../score/armyClasses'
import { useTable } from '../../table/useTable'
import { captureImages } from './tokenImages'
import { getNotch } from './tracks'
import { colors } from '../../theme/style'

/** The tokens on a card drawn whole, where they lie on the real one */
export const CardTokens: FC<{ index: number; width: number }> = ({ index, width }) => {
  const { rules } = useTable()
  const { front } = rules.material(MaterialType.Card).getItem<CardId>(index).id
  const strength = rules.material(MaterialType.ForceToken).parent(index).getItem()
  const capture = isGiant(front!) ? rules.material(MaterialType.CaptureToken).parent(index).getItem<DwarfType>()?.id : undefined
  const followed = rules.material(MaterialType.ClassToken).parent(index).getItem<DwarfType>()?.id
  return (
    <>
      {rules.material(MaterialType.PowerToken).parent(index).length > 0 && <img src={power} alt="" css={powerCss} />}
      {strength && <img src={force} alt="" css={forceCss} style={{ top: `${getNotch(front!, strength.location.x ?? 0).y * 100}%` }} />}
      {capture !== undefined && <img src={captureImages[capture]} alt="" css={captureCss} />}
      {followed !== undefined && (
        <span css={classCss} style={{ background: armyClasses[followed].color, width: `${width * 0.24}em`, height: `${width * 0.24}em` }}>
          <img src={armyClasses[followed].icon} alt="" />
        </span>
      )}
    </>
  )
}

const powerCss = css`
  position: absolute;
  left: 36%;
  top: 38%;
  width: 28%;
`

const forceCss = css`
  position: absolute;
  left: 4%;
  width: 21%;
  transform: translateY(-50%) rotate(-90deg);
`

const captureCss = css`
  position: absolute;
  left: 38%;
  top: 34%;
  width: 24%;
`

const classCss = css`
  position: absolute;
  right: 5%;
  top: 4%;
  display: grid;
  place-items: center;
  border-radius: 0.5em;
  box-shadow: 0 0.1em 0.5em ${colors.shadow};

  > img {
    height: 76%;
    filter: brightness(0) invert(1);
  }
`
