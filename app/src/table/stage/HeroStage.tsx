import { css } from '@emotion/react'
import { CardId, Cards } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { useLegalMoves } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { cardRatio, getGridPlace, getReadHero, heroPlaces } from '../../locator/TableLayout'
import { cardDescription } from '../../material/DwarfCardDescription'
import { armyClasses } from '../../score/armyClasses'
import { getScores } from '../../score/getGain'
import { ScoreLabel } from '../../score/ScoreLabel'
import { recruitButtonCss } from '../../theme/moveButtonCss'
import { displayFont } from '../../theme/theme'
import { placeCss } from '../placeCss'
import { useTable } from '../useTable'
import { ChoiceButton } from './ChoiceButton'
import { CloseButton, depthCss, portraitTitleCss, Slab, textDepthCss, titleCss } from './Slab'

/** Every hero, and the one you read at their side, with what you win and the button to recruit */
export const HeroStage: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const { slab, grid, detail } = places.stage.heroes
  const isMyChoice = rules.game.rule?.id === RuleId.RecruitHero && rules.getActivePlayer() === context.player
  const moves = useLegalMoves<MoveItem>((move) => isMyChoice && isMoveItemType(MaterialType.Card)(move))
  const heroes = rules.material(MaterialType.Card).location(LocationType.HeroesDeck)
  const read = getReadHero(context)
  const available = moves.length ? moves.map((move) => move.itemIndex) : heroes.sort((item) => item.location.x!).getIndexes()
  const hero = read !== undefined && heroes.getIndexes().includes(read) ? read : available[0]
  const { isPortrait } = places
  const pad = isPortrait ? 1.6 : 3.1
  return (
    <>
      <Slab rect={slab} />
      <div css={[placeCss({ x: slab.x + pad, y: slab.y + (isPortrait ? 1.9 : 2.7), width: slab.width - 12, height: 6 }), textDepthCss]}>
        <h2 css={[titleCss, isPortrait && portraitTitleCss]}>{t(isMyChoice ? 'view.heroes.choose' : 'view.heroes')}</h2>
        {isPortrait && <p css={hintCss}>{t(isMyChoice ? 'view.heroes.read' : 'view.heroes.look')}</p>}
      </div>
      {Array.from({ length: heroPlaces }, (_, index) => {
        const { x, y } = getGridPlace(grid, index)
        const height = grid.size * cardRatio
        return <div key={index} css={[placeCss({ x: x - grid.size / 2, y: y - height / 2, width: grid.size, height }), textDepthCss, holeCss]} />
      })}
      {hero !== undefined && (
        <div css={[placeCss(detail), isPortrait ? textDepthCss : depthCss, detailCss, isPortrait && portraitDetailCss]}>
          <HeroDetail index={hero} moves={moves.filter((move) => move.itemIndex === hero)} />
        </div>
      )}
      <CloseButton rect={slab} />
    </>
  )
}

const HeroDetail: FC<{ index: number; moves: MoveItem[] }> = ({ index, moves }) => {
  const { t } = useTranslation()
  const { rules, places } = useTable()
  const card = rules.material(MaterialType.Card).getItem<CardId>(index).id.front!
  const name = getHeroName(t(`hero.name.${card}`))
  const { isPortrait } = places
  return (
    <>
      <img src={cardDescription.images[card]} alt={name} css={isPortrait ? portraitCardCss : cardCss} />
      <div css={textCss}>
        <h3>{name}</h3>
        <p>{t(`hero.text.${card}`, { grades: getHourya(card) })}</p>
        {moves.length === 1 && <HeroGain move={moves[0]} />}
        {moves.length === 1 && (
          <ChoiceButton move={moves[0]} css={recruitButtonCss}>
            {t('hero.recruit', { hero: name })}
          </ChoiceButton>
        )}
        {moves.length > 1 && (
          <>
            <p>
              <b>{t('hero.column')}</b>
            </p>
            <div css={columnsCss}>
              {moves.map((move) => (
                <ChoiceButton key={move.location.id} move={move} css={columnCss(armyClasses[move.location.id as DwarfType].color)}>
                  <img src={armyClasses[move.location.id as DwarfType].icon} alt={t(`dwarf-card.class.${move.location.id}`)} />
                </ChoiceButton>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

/** Only the class of the hero, before and after */
const HeroGain: FC<{ move: MoveItem }> = ({ move }) => {
  const { t } = useTranslation()
  const { rules, player } = useTable()
  if (player === undefined) return null
  const type: DwarfType = move.location.type === LocationType.Army ? move.location.id : DwarfType.Neutral
  const [before, after] = getScores(rules.game, move, player)
  return (
    <p css={gainCss}>
      <ScoreLabel type={type} />
      <b>{t('hero.score', { before: before.get(type), after: after.get(type) })}</b>
    </p>
  )
}

const getHourya = (card: number) => (Cards[card as keyof typeof Cards] as { minGrades?: number }).minGrades

/** The first name, without the nickname that follows */
export const getHeroName = (name: string) => /<0>(.*?)<\/0>/.exec(name)?.[1] ?? name

const hintCss = css`
  margin: 0.4em 0 0;
  font-size: 2em;
`

const holeCss = css`
  border-radius: 5% / 3.4%;
  background: #0004;
  box-shadow: inset 0 0.2em 0.8em #0008;
  pointer-events: none;
`

const detailCss = css`
  > img {
    display: block;
    border-radius: 5% / 3.4%;
    box-shadow: 0 0.4em 1em #000a;
  }
`

const cardCss = css`
  width: 100%;
`

const portraitDetailCss = css`
  display: flex;
  gap: 1.7em;
  padding: 1.7em;
  background: #1c2026;
  box-shadow: 0 -0.3em 1.2em #000a;
`

const portraitCardCss = css`
  flex: none;
  width: 15.2em;
  height: 22.5em;
`

const textCss = css`
  font-size: 2em;
  line-height: 1.3;

  > h3 {
    margin: 0;
    font: bold 2em/1 ${displayFont};
  }

  > p {
    margin: 0.5em 0;
  }

  img + & {
    padding-top: 0.6em;
  }
`

const gainCss = css`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.2em 0.8em;
`

const columnsCss = css`
  display: flex;
  gap: 0.35em;
`

const columnCss = (color: string) => css`
  width: 2.7em;
  height: 2.7em;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 0.3em;
  outline: 0.15em solid #f0b532;
  background: ${color};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: ${color};
    filter: brightness(1.25);
  }

  > img {
    height: 1.9em;
    filter: brightness(0) invert(1);
  }
`
