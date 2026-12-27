import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isCreateItemType, isMoveItemType, MaterialMove, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cardRatio } from '../locator/TableLayout'
import { useCardTexts } from '../material/useCardTexts'
import { useCloseView, useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { actionsCss, textCss, titleCss } from './dialogCss'
import { ClassButton } from './MoveButtons'
import { PanelDialog } from './PanelDialog'

/** Where a card goes, or the class it follows: your army stays in sight below */
export const ClassPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const { getName, getText } = useCardTexts()
  const close = useCloseView()
  const moves = useLegalMoves<MaterialMove>()
  const rule: RuleId = rules.game.rule!.id
  const card: Card = { [RuleId.Thrud]: Card.Thrud, [RuleId.Ylud]: Card.Ylud, [RuleId.Olrun]: Card.Olrun }[rule as number] ?? rules.remind(Memory.SpecialCard)
  const getMove = (type: DwarfType) =>
    moves.find((move) => (isMoveItemType(MaterialType.Card)(move) && move.location.id === type) || (isCreateItemType(MaterialType.ClassToken)(move) && move.item.id === type)) as MoveItem | undefined
  const rect = places.panels.getOverTaverns(context)
  const width = places.isPortrait ? 15 : Math.min(26, (rect.height - 5) / cardRatio)
  const buttons = (
    <div css={[actionsCss, places.isPortrait ? portraitButtonsCss : buttonsCss]}>
      {dwarfTypes.map((type) => {
        const move = getMove(type)
        return move && <ClassButton key={type} type={type} move={move} />
      })}
    </div>
  )
  return (
    <PanelDialog rect={rect} close={close} css={[panelCss, places.isPortrait && portraitCss]}>
      <CardFace card={card} width={width} />
      <div css={infoCss}>
        <h2 css={titleCss}>{t(rule === RuleId.Olrun ? 'class.choose.olrun' : 'class.choose', { card: getName(card) })}</h2>
        <p css={textCss}>{getText(card)}</p>
        {!places.isPortrait && buttons}
      </div>
      {places.isPortrait && buttons}
    </PanelDialog>
  )
}

const panelCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3.6em;
  padding: 2em 7em 2em 3em;
`

const portraitCss = css`
  flex-wrap: wrap;
  gap: 1.8em;
  padding: 1.6em;

  > div:first-of-type {
    flex: 1 1 0;
  }
`

const infoCss = css`
  flex: 0 1 100em;
  display: grid;
  gap: 1.6em;

  > h2 {
    padding-right: max(4.4em, 34px);
  }
`

const buttonsCss = css`
  justify-content: flex-start;
`

const portraitButtonsCss = css`
  flex: 0 0 100%;
  gap: 1.2em;
`
