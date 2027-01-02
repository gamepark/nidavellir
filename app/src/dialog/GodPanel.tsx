import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { CustomMove, isCustomMoveType } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cardRatio, getSwappedCard } from '../locator/TableLayout'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { ChoiceButton } from './ChoiceButton'
import { plainButtonCss, smallTitleCss, textCss } from './dialogCss'
import { PanelDialog } from './PanelDialog'

/** Loki or Freya, before the bids: the cards of the taverns are chosen on the table */
export const GodPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const pass = useLegalMoves<CustomMove>(isCustomMoveType(CustomMoveType.Pass))[0]
  const isLoki = rules.game.rule?.id === RuleId.Loki
  const rect = places.panels.getUnderTaverns(context)
  const key = isLoki ? 'loki' : getSwappedCard(context) === undefined ? 'freya' : 'freya.second'
  return (
    <PanelDialog rect={rect} css={[panelCss, places.isPortrait && portraitCss]}>
      <CardFace card={isLoki ? Card.Loki : Card.Freya} width={(rect.height - (places.isPortrait ? 3 : 1.6)) / cardRatio} />
      <div css={infoCss}>
        <h2 css={smallTitleCss}>{t(isLoki ? 'god.loki.title' : 'god.freya.title')}</h2>
        <p css={textCss}>{t(`god.${key}`)}</p>
      </div>
      {pass && (
        <ChoiceButton move={pass} css={[plainButtonCss, placeCss]}>
          {t('god.keep')}
        </ChoiceButton>
      )}
    </PanelDialog>
  )
}

const panelCss = css`
  /* It has little height: the card under the mouse goes further */
  overflow: visible;
  display: flex;
  align-items: center;
  gap: 2em;
  padding: 0 1.6em 0 0.8em;
`

const portraitCss = css`
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: 1fr auto;
  gap: 0.8em 1.6em;
  padding: 1.4em;

  > button:first-of-type {
    grid-row: 1 / 3;
  }
`

const infoCss = css`
  flex: 1;
  display: grid;
  gap: 0.6em;
`

const placeCss = css`
  && {
    flex: none;
    justify-self: start;
  }
`
