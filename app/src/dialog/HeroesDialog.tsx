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
import { CardText } from './CardText'
import { textCss, titleCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { MoveButtons } from './MoveButtons'
import { getOnlyMove } from './onlyMove'
import { useDialogSize } from './useDialogSize'
import { colors } from '../theme/style'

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
  const detail = isPortrait ? (moves.length ? 28 : 22) * text + 9 : 34
  const cards = isPortrait ? fitCards(count, width, height - detail - 16 * text, 12, gap) : fitCards(count, width - detail - 4, height - 15 * text, 18, gap)
  // The window keeps its height from one hero to the next: at the side of the cards, or below them on a vertical screen
  const lines = Math.ceil(heroes.length / cards.perLine)
  const detailHeight = isPortrait ? detail : Math.max(lines * (cards.width * cardRatio + gap) - gap, Math.min(60, height - 15 * text))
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
            height={detailHeight}
            isChoice={moves.length > 0}
            moves={moves.filter((move) => move.itemIndex === hero)}
            label={t('hero.recruit', { hero: getName(heroes.getItem<CardId>(hero).id.front!) })}
          />
        )}
      </div>
    </GameDialog>
  )
}

type HeroDetailProps = { card: Card; width: number; height: number; moves: MoveItem[]; label: string; isChoice: boolean }

/** Only the text scrolls when it is too long: the buttons are always in sight */
const HeroDetail: FC<HeroDetailProps> = ({ card, width, height, moves, label, isChoice }) => {
  const { t } = useTranslation()
  const { rules, player } = useTable()
  const { getName, getText } = useCardTexts()
  const { isPortrait, text } = useDialogSize()
  const cardWidth = isPortrait ? 15 : Math.min(width - 4, (height - (isChoice ? 40 : 28) * text) / cardRatio)
  const location = moves.length === 1 ? moves[0].location : undefined
  const type: DwarfType = location?.type === LocationType.Army ? location.id : DwarfType.Neutral
  return (
    <div css={[detailCss, isPortrait && portraitDetailCss]} style={isPortrait ? { height: `${height}em` } : { width: `${width}em`, height: `${height}em` }}>
      {/* Without the room to see it, the one selected among the others is enough */}
      {cardWidth >= 9 && <CardFace card={card} width={cardWidth} />}
      <div css={infoCss}>
        <h3 css={titleCss}>{getName(card)}</h3>
        <p key={card} css={[textCss, scrollCss]} tabIndex={0}>
          <CardText card={card}>{getText(card)}</CardText>
        </p>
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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.8em;

  > :last-child {
    flex: 1;
  }
`

const portraitDetailCss = css`
  flex-direction: row;
  align-items: stretch;
  box-sizing: border-box;
  margin: 0 -1.6em -2em;
  padding: 1.6em;
  background: #1c2026;
  box-shadow: 0 -0.3em 1.2em ${colors.shadow};
`

const infoCss = css`
  display: flex;
  flex-direction: column;
  gap: 1.1em;
  width: 100%;
  min-height: 0;

  > * {
    flex: none;
  }
`

/** Its end fades: there is more to read below. It takes all the room, for the buttons to stay at the same place */
const scrollCss = css`
  && {
    flex: 1 1 auto;
    min-height: 0;
    padding-bottom: 0.7em;
    overflow-y: auto;
    scrollbar-width: thin;
    mask-image: linear-gradient(#000 calc(100% - 0.9em), transparent);
  }
`

const scoreCss = css`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.2em 0.8em;
`
