import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useCardTexts } from '../material/useCardTexts'
import { ClassIcon } from '../score/ClassIcon'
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
  // The five classes hold on one line: their icons, as on the headers of the army
  const isLine = moves.length > 2
  const captured = moves.find((move) => move.location.type === LocationType.Captured)
  return (
    <div css={isLine ? lineCss : actionsCss}>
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
        return <ClassButton key={move.location.id} type={move.location.id} move={move} isIcon={isLine} />
      })}
    </div>
  )
}

export const ClassButton: FC<{ type: DwarfType; move: MoveItem; isIcon?: boolean }> = ({ type, move, isIcon }) => {
  const { t } = useTranslation()
  return (
    <ChoiceButton move={move} css={[goldButtonCss, classButtonCss, isIcon && iconButtonCss]} aria-label={t(`class.${type}`)} title={isIcon ? t(`class.${type}`) : undefined}>
      <ClassIcon type={type} />
      {!isIcon && t(`class.${type}`)}
    </ChoiceButton>
  )
}

const lineCss = css`
  display: flex;
  justify-content: center;
  gap: 0.8em;
`

const iconButtonCss = css`
  && {
    flex: 0 1 3em;
    justify-content: center;
    padding: 0.3em 0;
  }
`
