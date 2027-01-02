import { css } from '@emotion/react'
import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { DrawCard, Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { fitCards } from '../locator/fitCards'
import { useCloseView, useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { CardSummary } from './CardSummary'
import { useChoose } from './ChoiceButton'
import { actionsCss, goldButtonCss, textCss, titleCss } from './dialogCss'
import { MoveButtons } from './MoveButtons'
import { getOnlyMove } from './onlyMove'
import { PanelDialog } from './PanelDialog'
import { hasCard } from './sources'

const SKYMIR_LEFT = 3

/** Some cards to choose from: touch the ones you want, read them, then keep them. They take the place of the taverns: your army stays in sight below */
export const CardsPanel: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const { isPortrait } = places
  const close = useCloseView()
  const choose = useChoose()
  const [selection, setSelection] = useState<number[]>([])
  const rule: RuleId = rules.game.rule!.id
  const isCamp = rule === RuleId.PickCamp
  const moves = useLegalMoves<MoveItem>(isMoveItemType(MaterialType.Card))
  const cards = rules
    .material(MaterialType.Card)
    .location(isCamp ? LocationType.Camp : LocationType.Hand)
    .player(isCamp ? undefined : player)
    .sort((card) => card.location.x!)
  if (!cards.length) return null
  const getKept = () => {
    if (rule === RuleId.Skymir) return Math.max(1, cards.length - SKYMIR_LEFT)
    return rule === RuleId.DrawCard ? rules.remind<DrawCard>(Memory.DrawCard).keep : 1
  }
  const kept = getKept()
  const select = (index: number) => setSelection(selection.includes(index) ? selection.filter((other) => other !== index) : [...selection, index].slice(-kept))
  const selected = selection.filter((index) => cards.getIndexes().includes(index))
  const selectedMoves = moves.filter((move) => selected.includes(move.itemIndex))
  const last = selected[selected.length - 1]
  const source = { [RuleId.Skymir]: Card.Skymir, [RuleId.Frigg]: Card.Frigg, [RuleId.PickCamp]: Card.Holda }[rule as number] ?? (hasCard(Card.Garm, context) && cards.length > 3 ? Card.Garm : undefined)
  const rect = places.panels.getOverTaverns(context)
  // On a wide screen, what you read is at the right of the cards. On a vertical one, it takes the place of the hint
  const size = isPortrait ? fitCards(cards.length, rect.width - 3, rect.height - 19, 15, gap) : fitCards(cards.length, rect.width - infoWidth - 10, rect.height - 12, 26, gap)
  const card = last === undefined ? undefined : cards.getItem<CardId>(last).id.front
  const hint = source !== undefined ? <Trans i18nKey={`cards.source.${source}`} components={[<CardLink key={0} card={source} />]} /> : t('cards.source.pioneer')
  const action =
    kept === 1 && selected.length === 1 ? (
      <MoveButtons moves={selectedMoves} label={t(isCamp ? 'card.take' : rule === RuleId.Frigg ? 'frigg.play' : 'cards.confirm', { count: 1 })} />
    ) : (
      <div css={actionsCss}>
        <button css={goldButtonCss} disabled={selected.length < kept} onClick={() => choose(...selected.map((index) => selectedMoves.find((move) => move.itemIndex === index)!))}>
          {selected.length < kept ? t('cards.missing', { count: kept - selected.length }) : t('cards.confirm', { count: kept })}
        </button>
      </div>
    )
  return (
    <PanelDialog rect={rect} close={close} css={isPortrait ? portraitCss : landscapeCss}>
      <h2 css={titleCss}>{isCamp ? t('cards.camp') : t(rule === RuleId.Frigg ? 'frigg.choose' : 'cards.keep', { kept, count: cards.length })}</h2>
      <div css={rowCss} style={{ maxWidth: `${size.perLine * (size.width + gap) - gap}em` }}>
        {cards.entries.map(([index, item]) => (
          <CardFace
            key={index}
            card={(item.id as CardId).front!}
            width={size.width}
            isPlayable
            isSelected={selected.includes(index)}
            move={kept === 1 ? getOnlyMove(moves, index) : undefined}
            onClick={() => select(index)}
          />
        ))}
      </div>
      <div css={infoCss}>
        {(!isPortrait || card === undefined) && <p css={textCss}>{hint}</p>}
        {(!isPortrait || card !== undefined) && <CardSummary card={card}>{t('cards.touch')}</CardSummary>}
        {action}
      </div>
    </PanelDialog>
  )
}

/** In em of the table */
const gap = 1.6
const infoWidth = 38

const landscapeCss = css`
  display: grid;
  grid-template: auto 1fr / 1fr ${infoWidth}em;
  align-items: center;
  gap: 1em 3em;
  padding: 1.6em 2.4em;

  > h2 {
    grid-column: 1 / -1;
    padding-right: 3em;
  }
`

const portraitCss = css`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.8em;
  padding: 1em 1.2em;

  > h2 {
    padding-right: max(4.4em, 40px);
  }
`

const rowCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${gap}em;
  margin: 0 auto;
`

const infoCss = css`
  display: grid;
  gap: 1em;
`
