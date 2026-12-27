import { css } from '@emotion/react'
import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fitCards } from '../locator/fitCards'
import { cardRatio } from '../locator/TableLayout'
import { useCardTexts } from '../material/useCardTexts'
import { ScoreLabel } from '../score/ScoreLabel'
import { useTable } from '../table/useTable'
import { CardFace } from './CardFace'
import { textCss, titleCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { MoveButtons } from './MoveButtons'
import { getOnlyMove } from './onlyMove'
import { useDialogSize } from './useDialogSize'

const gap = 1.2

/** Every hero, and the one you read at their side, with the button to recruit */
export const HeroesDialog: FC<{ close?: () => void }> = ({ close }) => {
  const { t } = useTranslation()
  const { rules, context } = useTable()
  const [read, setRead] = useState<number>()
  const { getName } = useCardTexts()
  const { isPortrait, width, height, text } = useDialogSize()
  const isMyChoice = rules.game.rule?.id === RuleId.RecruitHero && rules.getActivePlayer() === context.player
  const moves = useLegalMoves<MoveItem>((move) => isMyChoice && isMoveItemType(MaterialType.Card)(move))
  const heroes = rules.material(MaterialType.Card).location(LocationType.HeroesDeck).sort((item) => item.location.x!)
  const available = moves.length ? moves.map((move) => move.itemIndex) : heroes.getIndexes()
  const hero = read !== undefined && heroes.getIndexes().includes(read) ? read : available[0]
  // The cards keep their size when some of them are gone
  const count = Math.max(21, heroes.length)
  const detail = isPortrait ? 21 * text + 8 : 34
  const cards = isPortrait ? fitCards(count, width, height - detail - 16 * text, 12, gap) : fitCards(count, width - detail - 4, height - 15 * text, 18, gap)
  return (
    <GameDialog title={t(isMyChoice ? 'view.heroes.choose' : 'view.heroes')} hint={t(isMyChoice ? 'view.heroes.read' : 'view.heroes.look')} close={close}>
      <div css={isPortrait ? portraitCss : landscapeCss}>
        <div css={gridCss(cards.perLine, cards.width)}>
          {heroes.entries.map(([index, item]) => (
            <CardFace key={index} card={(item.id as CardId).front!} width={cards.width} isSelected={index === hero} move={getOnlyMove(moves, index)} onClick={() => setRead(index)} />
          ))}
        </div>
        {hero !== undefined && (
          <HeroDetail
            card={heroes.getItem<CardId>(hero).id.front!}
            width={detail}
            moves={moves.filter((move) => move.itemIndex === hero)}
            label={t('hero.recruit', { hero: getName(heroes.getItem<CardId>(hero).id.front!) })}
          />
        )}
      </div>
    </GameDialog>
  )
}

export const HeroDetail: FC<{ card: Card; width: number; moves: MoveItem[]; label: string }> = ({ card, width, moves, label }) => {
  const { t } = useTranslation()
  const { rules, player } = useTable()
  const { getName, getText } = useCardTexts()
  const { isPortrait, height, text } = useDialogSize()
  const cardWidth = isPortrait ? 15 : Math.min(width - 4, (height - 18 - 32 * text) / cardRatio)
  const location = moves.length === 1 ? moves[0].location : undefined
  const type: DwarfType = location?.type === LocationType.Army ? location.id : DwarfType.Neutral
  return (
    <div css={[detailCss, isPortrait && portraitDetailCss]} style={isPortrait ? { minHeight: `${width}em` } : { width: `${width}em` }}>
      <CardFace card={card} width={cardWidth} />
      <div css={infoCss}>
        <h3 css={titleCss}>{getName(card)}</h3>
        <p css={textCss}>{getText(card)}</p>
        {/* What the class of the hero is worth now. The points the hero would bring are for the player to work out */}
        {location && player !== undefined && (
          <p css={[textCss, scoreCss]}>
            <ScoreLabel type={type} />
            <b>{t('help.points', { score: new Score(rules.game, player).get(type) })}</b>
          </p>
        )}
        {moves.length > 1 && (
          <p css={textCss}>
            <b>{t('hero.column')}</b>
          </p>
        )}
        {moves.length > 0 && <MoveButtons moves={moves} label={label} />}
      </div>
    </div>
  )
}

const landscapeCss = css`
  display: flex;
  align-items: flex-start;
  gap: 4em;
`

const portraitCss = css`
  display: grid;
  gap: 1.6em;
`

const gridCss = (perLine: number, width: number) => css`
  display: grid;
  grid-template-columns: repeat(${perLine}, ${width}em);
  gap: ${gap}em;
  justify-content: center;
`

const detailCss = css`
  flex: none;
  display: grid;
  justify-items: center;
  gap: 1.8em;
`

const portraitDetailCss = css`
  grid-template-columns: auto 1fr;
  justify-items: stretch;
  align-items: start;
  box-sizing: border-box;
  margin: 0 -1.6em -2em;
  padding: 1.6em;
  background: #1c2026;
  box-shadow: 0 -0.3em 1.2em #000a;
`

const infoCss = css`
  display: grid;
  align-content: start;
  gap: 1.1em;
  width: 100%;
`

const scoreCss = css`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.2em 0.8em;
`
