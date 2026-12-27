import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getSpread } from '../locator/spread'
import { cardRatio } from '../locator/TableLayout'
import { useCardTexts } from '../material/useCardTexts'
import { useCloseView, useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardText } from './CardText'
import { textCss, titleCss } from './dialogCss'
import { PanelDialog } from './PanelDialog'
import { TablePanel } from './TablePanel'

/** The card to place, or that follows a class: the choice is made on the columns of your army, in sight below (see PlaceCardButtons) */
export const ClassPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const { getName, getText } = useCardTexts()
  const close = useCloseView()
  const rule: RuleId = rules.game.rule!.id
  const card: Card = { [RuleId.Thrud]: Card.Thrud, [RuleId.Ylud]: Card.Ylud, [RuleId.Olrun]: Card.Olrun }[rule as number] ?? rules.remind(Memory.SpecialCard)
  const rect = places.panels.getOverTaverns(context)
  const width = places.isPortrait ? 15 : Math.min(26, (rect.height - 5) / cardRatio)
  const spread = getSpread(context)
  const info = (
    <div css={infoCss}>
      <h2 css={titleCss}>{t(rule === RuleId.Olrun ? 'class.choose.olrun' : 'class.choose', { card: getName(card) })}</h2>
      <p css={textCss}><CardText card={card}>{getText(card)}</CardText></p>
    </div>
  )
  // Olrun stays where she is: only her picture is here. The others come on the panel, and are dragged from there
  if (rule === RuleId.Olrun) {
    return (
      <PanelDialog rect={rect} close={close} css={[panelCss, places.isPortrait && portraitCss]}>
        <CardFace card={card} width={width} />
        {info}
      </PanelDialog>
    )
  }
  if (!spread) return null
  return (
    <TablePanel rect={rect} close={close} css={[panelCss, places.isPortrait && portraitCss]}>
      <div style={{ flex: 'none', width: `${spread.cardWidth}em` }} />
      {info}
    </TablePanel>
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
  gap: 1.8em;
  padding: 1.6em;

  > :last-child {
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
