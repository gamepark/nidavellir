import { css } from '@emotion/react'
import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType, isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { plate } from '../locator/TableLayout'
import { runeButtonCss } from '../table/runeButtonCss'
import { RunePlate } from '../table/RunePlate'
import { useCloseView, useTable } from '../table/useTable'
import { CardLink } from './CardLink'
import { ChoiceButton } from './ChoiceButton'
import { goldButtonCss, textCss, titleCss } from './dialogCss'
import { DraggableCard } from './DraggableCard'
import { PanelDialog } from './PanelDialog'
import { fitCards } from './useDialogSize'

const causes: Partial<Record<RuleId, Card>> = {
  [RuleId.Bonfur]: Card.Bonfur,
  [RuleId.Dagda]: Card.Dagda,
  [RuleId.HofudDiscard]: Card.Hofud,
  [RuleId.Brisingamens]: Card.Brisingamens
}

/**
 * Your army must lose a card: those you can choose are spread in place of the taverns, as they overlap in their columns. Thor can prevent it.
 * They can be dragged to the discard pile from here, or from your army below
 */
export const LoseCardPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const close = useCloseView()
  const moves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Discard)
  const thor = useLegalMoves<DeleteItem>(isDeleteItemType(MaterialType.PowerToken))[0]
  const cause = causes[rules.game.rule!.id as RuleId]
  if (cause === undefined || !moves.length) return null
  const { isPortrait } = places
  const count = cause === Card.Dagda ? (rules.remind(Memory.DiscardCount) ?? (rules.remind(Memory.Dagda) ? 1 : 2)) : 1
  // In the order of the columns, then of the ranks
  const cards = rules
    .material(MaterialType.Card)
    .location(LocationType.Army)
    .player(player)
    .index(moves.map((move) => move.itemIndex))
    .sort(
      (card) => card.location.id,
      (card) => card.location.x!
    )
  const rect = places.panels.getOverTaverns(context)
  // The plates go a little over the bottom of the cards
  const size = fitCards(cards.length, rect.width - 5, rect.height - (isPortrait ? 15 : 14) - (thor ? 6 : 0), isPortrait ? 17 : 24, gap)
  const plateWidth = Math.min(6, Math.max(isPortrait ? 5 : 4, size.width * 0.32))
  return (
    <PanelDialog rect={rect} close={close} css={[panelCss, isPortrait && portraitCss]}>
      <header css={headerCss}>
        <h2 css={titleCss}>{t('thor.title', { count })}</h2>
        <p css={textCss}>
          <Trans i18nKey={`thor.cause.${cause}`} values={{ count }} components={[<CardLink key={0} card={cause} />]} />
        </p>
      </header>
      <div css={cardsCss} style={{ maxWidth: `${size.perLine * (size.width + gap) - gap}em` }}>
        {cards.entries.map(([index, item]) => (
          <DraggableCard key={index} card={(item.id as CardId).front!} index={index} width={size.width}>
            <div css={plateCss} style={{ width: `${plateWidth}em`, height: `${plateWidth * plate.ratio}em` }}>
              <ChoiceButton move={moves.find((move) => move.itemIndex === index)!} css={[runeButtonCss, centerCss]} aria-label={t('rule.card.moves.discard')} title={t('rule.card.moves.discard')}>
                <RunePlate rune="discard" />
              </ChoiceButton>
            </div>
          </DraggableCard>
        ))}
      </div>
      {thor && (
        <div css={thorCss}>
          <p css={textCss}>
            <Trans i18nKey="thor.help" components={[<CardLink key={0} card={Card.Thor} />]} />
          </p>
          <ChoiceButton move={thor} css={goldButtonCss}>
            {t('thor.use')}
          </ChoiceButton>
        </div>
      )}
    </PanelDialog>
  )
}

/** In em of the table */
const gap = 1.8

const panelCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 1em;
  padding: 1.6em 2.4em 2.2em;
`

const portraitCss = css`
  padding: 1em 1.2em 2em;
`

const headerCss = css`
  align-self: stretch;
  display: grid;
  gap: 0.6em;
  padding-right: max(4.4em, 40px);
`

const cardsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${gap}em;
  margin: auto 0;
`

/** At the bottom of the card, as in the taverns */
const plateCss = css`
  position: absolute;
  bottom: -1.4em;
  left: 50%;
  z-index: 2;
  translate: -50%;
`

const centerCss = css`
  && {
    min-height: 0;
    transform: translate(-50%, -50%);
    cursor: pointer;
  }
`

const thorCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.8em 2em;
`
