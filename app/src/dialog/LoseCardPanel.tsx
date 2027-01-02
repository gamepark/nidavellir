import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ItemMenuButton, useDraggedItem, useLegalMoves, usePlay } from '@gamepark/react-game'
import { DeleteItem, isDeleteItemType, isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { getSpread } from '../locator/spread'
import { cardRatio, plate } from '../locator/TableLayout'
import { placeCss } from '../table/placeCss'
import { runeButtonCss } from '../table/runeButtonCss'
import { RunePlate } from '../table/RunePlate'
import { useCloseView, useTable } from '../table/useTable'
import { CardLink } from './CardLink'
import { ChoiceButton } from './ChoiceButton'
import { goldButtonCss, textCss, titleCss } from './dialogCss'
import { TablePanel } from './TablePanel'

const causes: Partial<Record<RuleId, Card>> = {
  [RuleId.Bonfur]: Card.Bonfur,
  [RuleId.Dagda]: Card.Dagda,
  [RuleId.HofudDiscard]: Card.Hofud,
  [RuleId.Brisingamens]: Card.Brisingamens
}

/**
 * Your army must lose a card: those you can choose are spread in place of the taverns, as they overlap in their columns. Thor can prevent it.
 * They come from your army onto the panel, and go back once you have chosen (see Spread)
 */
export const LoseCardPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const close = useCloseView()
  const play = usePlay()
  const dragged = useDraggedItem()
  const moves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Discard)
  const thor = useLegalMoves<DeleteItem>(isDeleteItemType(MaterialType.PowerToken))[0]
  const cause = causes[rules.game.rule!.id as RuleId]
  const spread = getSpread(context)
  if (cause === undefined || !spread) return null
  const { isPortrait } = places
  const count = cause === Card.Dagda ? (rules.remind(Memory.DiscardCount) ?? (rules.remind(Memory.Dagda) ? 1 : 2)) : 1
  const width = Math.min(6, Math.max(isPortrait ? 5 : 4, spread.cardWidth * 0.32))
  const height = width * plate.ratio
  const label = t('rule.card.moves.discard')
  return (
    <>
      <TablePanel rect={spread.rect} close={close} css={[panelCss, isPortrait && portraitCss]}>
        <header css={headerCss}>
          <h2 css={titleCss}>{t('thor.title', { count })}</h2>
          <p css={textCss}>
            <Trans i18nKey={`thor.cause.${cause}`} values={{ count }} components={[<CardLink key={0} card={cause} />]} />
          </p>
        </header>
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
      </TablePanel>
      {/* At the bottom of the cards, as in the taverns */}
      {spread.cards.map(({ index, x, y }) => {
        const move = moves.find((move) => move.itemIndex === index)
        if (!move || dragged?.index === index) return null
        return (
          <div key={index} css={[placeCss({ x: x - width / 2, y: y + (spread.cardWidth * cardRatio) / 2 + 1.4 - height, width, height }), plateCss]}>
            <ItemMenuButton x={0} y={0} css={runeButtonCss} aria-label={label} title={label} onClick={() => play(move)}>
              <RunePlate rune="discard" />
            </ItemMenuButton>
          </div>
        )
      })}
    </>
  )
}

const panelCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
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

const plateCss = css`
  transform: translateZ(9em);
`

const thorCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.8em 2em;
`
