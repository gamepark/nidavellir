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
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { CardLink } from './CardLink'
import { CardSummary } from './CardSummary'
import { useChoose } from './ChoiceButton'
import { actionsCss, cardsCss, goldButtonCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { MoveButtons } from './MoveButtons'
import { getOnlyMove } from './onlyMove'
import { hasCard } from './sources'
import { fitCards, useDialogSize } from './useDialogSize'

const SKYMIR_LEFT = 3

/** Some cards to choose from: touch the ones you want, read them, then keep them */
export const CardsDialog: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context } = useTable()
  const { width, height, text, isPortrait } = useDialogSize()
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
  const size = fitCards(cards.length, width, height - (isPortrait ? 42 : 36) * text, 27, 2)
  return (
    <GameDialog
      title={isCamp ? t('cards.camp') : t('cards.keep', { kept, count: cards.length })}
      hint={source !== undefined ? <Trans i18nKey={`cards.source.${source}`} components={[<CardLink key={0} card={source} />]} /> : t('cards.source.pioneer')}
    >
      <div css={[cardsCss(2), rowCss]} style={{ maxWidth: `${size.perLine * (size.width + 2)}em` }}>
        {cards.entries.map(([index, item]) => (
          <CardFace key={index} card={(item.id as CardId).front!} width={size.width} isPlayable isSelected={selected.includes(index)} move={kept === 1 ? getOnlyMove(moves, index) : undefined} onClick={() => select(index)} />
        ))}
      </div>
      <CardSummary card={last === undefined ? undefined : cards.getItem<CardId>(last).id.front}>{t('cards.touch')}</CardSummary>
      {kept === 1 && selected.length === 1 ? (
        <MoveButtons moves={selectedMoves} label={t(isCamp ? 'card.take' : 'cards.confirm', { count: 1 })} />
      ) : (
        <div css={actionsCss}>
          <button css={goldButtonCss} disabled={selected.length < kept} onClick={() => choose(...selected.map((index) => selectedMoves.find((move) => move.itemIndex === index)!))}>
            {selected.length < kept ? t('cards.missing', { count: kept - selected.length }) : t('cards.confirm', { count: kept })}
          </button>
        </div>
      )}
    </GameDialog>
  )
}

const rowCss = css`
  margin: 0.6em auto;
`
