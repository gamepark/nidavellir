import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useCloseView, useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { ChoiceButton } from './ChoiceButton'
import { goldButtonCss, textCss, titleCss } from './dialogCss'
import { PanelDialog } from './PanelDialog'

const causes: Partial<Record<RuleId, Card>> = {
  [RuleId.Bonfur]: Card.Bonfur,
  [RuleId.Dagda]: Card.Dagda,
  [RuleId.HofudDiscard]: Card.Hofud,
  [RuleId.Brisingamens]: Card.Brisingamens
}

/** Your army must lose a card, that you touch below, or Thor prevents it */
export const ThorPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const close = useCloseView()
  const thor = useLegalMoves<DeleteItem>(isDeleteItemType(MaterialType.PowerToken))[0]
  const cause = causes[rules.game.rule!.id as RuleId]
  if (cause === undefined || !thor) return null
  const count = cause === Card.Dagda ? (rules.remind(Memory.DiscardCount) ?? 2) : 1
  const { isPortrait } = places
  const rect = places.panels.getOverTaverns(context)
  const width = isPortrait ? 13 : 24
  return (
    <PanelDialog rect={rect} close={close} css={[panelCss, isPortrait && portraitCss]}>
      <CardFace card={cause} width={width} />
      <div css={infoCss}>
        <h2 css={titleCss}>{t('thor.title', { count })}</h2>
        <p css={textCss}>
          <Trans i18nKey={`thor.cause.${cause}`} values={{ count }} components={[<CardLink key={0} card={cause} />]} />
        </p>
        <p css={textCss}>
          <Trans i18nKey="thor.help" components={[<CardLink key={0} card={Card.Thor} />]} />
        </p>
        <ChoiceButton move={thor} css={goldButtonCss}>
          {t('thor.use')}
        </ChoiceButton>
      </div>
      <CardFace card={Card.Thor} width={width} />
    </PanelDialog>
  )
}

const panelCss = css`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4em;
  padding: 2em 7em 2em 3em;
`

/** The text on the whole width, between the two cards and the button */
const portraitCss = css`
  align-items: flex-start;
  gap: 1.4em;
  padding: 1.6em;

  > button:last-of-type {
    display: none;
  }
`

const infoCss = css`
  flex: 0 1 56em;
  display: grid;
  justify-items: start;
  gap: 1.6em;

  > h2 {
    padding-right: max(4.4em, 34px);
  }
`
