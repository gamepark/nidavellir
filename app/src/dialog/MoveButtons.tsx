import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useCardTexts } from '../material/useCardTexts'
import { armyClasses } from '../score/armyClasses'
import { useTable } from '../table/useTable'
import { ChoiceButton } from './ChoiceButton'
import { actionsCss, classButtonCss, goldButtonCss } from './dialogCss'

type MoveButtonsProps = {
  /** Every place where the card can go */
  moves: MoveItem[]
  /** When there is only one */
  label: string
}

/** One button when the card has one place to go, or one per class, or one for the army and one for the giant */
export const MoveButtons: FC<MoveButtonsProps> = ({ moves, label }) => {
  const { t } = useTranslation()
  const { rules } = useTable()
  const { getName } = useCardTexts()
  const captured = moves.find((move) => move.location.type === LocationType.Captured)
  return (
    <div css={actionsCss}>
      {moves.map((move) => {
        if (moves.length === 1) return <ChoiceButton key={0} move={move} css={goldButtonCss}>{label}</ChoiceButton>
        if (captured) {
          const giant = rules.material(MaterialType.Card).getItem<CardId>(captured.location.parent!).id.front!
          return (
            <ChoiceButton key={move.location.type} move={move} css={goldButtonCss}>
              {t(move === captured ? 'giant.under' : 'giant.army', { giant: getName(giant) })}
            </ChoiceButton>
          )
        }
        return <ClassButton key={move.location.id} type={move.location.id} move={move} />
      })}
    </div>
  )
}

export const ClassButton: FC<{ type: DwarfType; move: MoveItem }> = ({ type, move }) => {
  const { t } = useTranslation()
  return (
    <ChoiceButton move={move} css={classButtonCss(armyClasses[type].color)}>
      <img src={armyClasses[type].icon} alt="" />
      {t(`class.${type}`)}
    </ChoiceButton>
  )
}
