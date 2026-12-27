import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { usePlayerName } from '@gamepark/react-game'
import { FC, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CardFace } from '../dialog/CardFace'
import { GameDialog } from '../dialog/GameDialog'
import { Piece } from '../dialog/Piece'
import { useDialogSize } from '../dialog/useDialogSize'
import { armyColumns, cardRatio, getMe, getSeat, pennantPoint } from '../locator/TableLayout'
import { columnCss, columnHeaderCss, narrowHeaderCss } from '../table/columnCss'
import { ColumnHeader } from '../table/ColumnHeader'
import { fitName } from '../table/fitName'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'

/** In em, between two armies and between two columns */
const armyGap = 3.6
const columnGap = 0.5
/** The grades printed on a card are this far apart, for a width of 1 */
const gradeStep = 0.235

/** The armies of all the players with all their cards, two by two: the window scrolls. On a vertical screen, one under the other. By default, closing it goes back to the table */
export const ArmiesDialog: FC<{ close?: () => void; back?: () => void }> = ({ close, back }) => {
  const { t } = useTranslation()
  const { rules, context } = useTable()
  const { isPortrait, width } = useDialogSize()
  const players: PlayerId[] = [...rules.players].sort((a, b) => getSeat(a, context) - getSeat(b, context))
  const perLine = isPortrait ? 1 : 2
  const armyWidth = Math.min(isPortrait ? 100 : 74, (width - (perLine - 1) * armyGap) / perLine)
  const columnWidth = (armyWidth - 5 * columnGap) / 6
  const most = new Map(dwarfTypes.map((type) => [type, Math.max(1, ...players.map((player) => new Army(rules.game, player).countGradesOfType(type)))]))
  return (
    <GameDialog title={t('view.armies.title')} hint={t('view.armies.help')} close={close} back={back}>
      <div css={armiesCss} style={{ gridTemplateColumns: `repeat(${perLine}, ${armyWidth}em)` }}>
        {players.map((player) => (
          <PlayerArmy key={player} player={player} columnWidth={columnWidth} most={most} />
        ))}
      </div>
    </GameDialog>
  )
}

type PlayerArmyProps = { player: PlayerId; columnWidth: number; most: Map<DwarfType, number> }

const PlayerArmy: FC<PlayerArmyProps> = ({ player, columnWidth, most }) => {
  // As on the table: the class is seen on both sides of its cards
  const cardWidth = columnWidth - 1
  const { t } = useTranslation()
  const { rules, context } = useTable()
  const name = usePlayerName(player)
  const army = new Army(rules.game, player)
  const score = new Score(rules.game, player)
  const zone = rules.material(MaterialType.Card).location(LocationType.CommandZone).player(player)
  const distinctions = rules.material(MaterialType.Distinction).location(LocationType.CommandZone).player(player)
  /** The place of each card, in grades from the top of its column */
  const getPieces = (type: DwarfType): { step: number; piece: ReactNode }[] => {
    if (type !== DwarfType.Neutral) {
      return army
        .getCardOfType(type)
        .sort((card) => card.location.x!)
        .entries.map(([index, item]) => ({ step: army.getGradeIndex(item), piece: <CardFace key={index} card={(item.id as CardId).front!} width={cardWidth} /> }))
    }
    const cards = zone
      .id(({ front }: CardId) => front !== undefined)
      .sort((card) => card.location.x!)
      .entries.map(([index, item]) => <CardFace key={index} card={(item.id as CardId).front!} width={cardWidth} />)
    const tiles = distinctions.getItems<Distinction>().map(({ id }) => <Piece key={`distinction ${id}`} type={MaterialType.Distinction} itemId={id} width={cardWidth} role="img" aria-label={t(`distinction.title.${id}`)} />)
    return [...tiles, ...cards].map((piece, step) => ({ step, piece }))
  }
  return (
    <section css={armyCss}>
      <h3 css={player === getMe(context) && meCss}>
        <span style={{ fontSize: `${fitName(name, 40, 3.4)}em` }}>{name}</span>
        <b>{score.score}</b>
      </h3>
      <div css={columnsCss} style={{ gridTemplateColumns: `repeat(6, ${columnWidth}em)` }}>
        {armyColumns.map((type) => {
          const ranks = army.countGradesOfType(type)
          const pieces = getPieces(type)
          const height = pieces.length ? (Math.max(...pieces.map(({ step }) => step)) * gradeStep + cardRatio) * cardWidth : 0
          return (
            <div key={type}>
              <div css={[columnCss(type), clothCss]} />
              <header css={[columnHeaderCss, narrowHeaderCss, frontCss, ranks === most.get(type) && mostCss]}>
                <ColumnHeader type={type} ranks={ranks} points={type === DwarfType.Neutral ? score.get(type) + score.artefacts + score.mythology : score.get(type)} isNarrow />
              </header>
              <div css={cardsCss} style={{ height: `${height}em` }}>
                {pieces.map(({ step, piece }, index) => (
                  <div key={index} style={{ top: `${step * gradeStep * cardWidth}em` }}>
                    {piece}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

const armiesCss = css`
  display: grid;
  gap: 2.6em ${armyGap}em;
  justify-content: center;
`

const armyCss = css`
  > h3 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 0 0.4em;
    font-family: ${displayFont};
    font-size: 1em;

    > b {
      font-size: 3.4em;
      line-height: 1;
    }
  }
`

const meCss = css`
  color: ${colors.gold};
`

const columnsCss = css`
  display: grid;
  gap: ${columnGap}em;
  align-items: start;

  > div {
    position: relative;
    padding-bottom: ${pennantPoint + 0.6}em;
  }

  > div:hover {
    z-index: 1;
  }
`

/** Behind the cards, for the one under the mouse to grow out of its column */
const clothCss = css`
  position: absolute;
  inset: 0;
`

const frontCss = css`
  position: relative;
`

/** The most ranks of this class */
const mostCss = css`
  box-shadow: inset 0 0 0 0.3em ${colors.gold};
`

const cardsCss = css`
  position: relative;
  margin-top: 0.4em;
  min-height: 2.6em;

  > div {
    position: absolute;
    left: 0.5em;
  }

  /* Most cards are under the next ones */
  > div:hover {
    z-index: 4;
  }
`
