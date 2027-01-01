import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, MaterialContentProps, MaterialDescription, useRules } from '@gamepark/react-game'
import { MaterialMoveBuilder, MaterialRules } from '@gamepark/rules-api'
import { FC } from 'react'
import { colors, displayFont } from '../../theme/theme'
import { getNotch } from './tracks'

/** What a Valkyrie is worth now: her track is under the other cards of the command zone, so the token tells the number it points at */
export class ForceTokenDescription extends MaterialDescription {
  width = 1.7
  height = 1.15
  borderRadius = 0.2
  getImages() {
    return []
  }

  /** It is a part of the card, like the other tokens */
  getShortClickLocalMove({ rules, type, index }: ItemContext) {
    const parent = rules.material(type).getItem(index).location.parent!
    return MaterialMoveBuilder.displayMaterialHelp(MaterialType.Card, rules.material(MaterialType.Card).getItem(parent), parent)
  }

  /** It can be clicked, but there is nothing to play */
  highlight() {
    return false
  }

  content = ({ itemIndex }: MaterialContentProps) => <ForceValue index={itemIndex} />
}

const ForceValue: FC<{ index?: number }> = ({ index }) => {
  const rules = useRules<MaterialRules>()
  const token = index === undefined ? undefined : rules?.material(MaterialType.ForceToken).getItem(index)
  const card = token && rules?.material(MaterialType.Card).getItem<CardId>(token.location.parent!)
  if (!token || card?.id.front === undefined) return null
  return (
    <div css={valueCss}>
      <b>{getNotch(card.id.front, token.location.x ?? 0).value}</b>
    </div>
  )
}

const valueCss = css`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.2em;
  background: ${colors.gold};
  box-shadow: 0 0.05em 0.2em ${colors.shadow};
  color: #1d1506;

  > b {
    font: bold 1.1em/1 ${displayFont};
  }
`
