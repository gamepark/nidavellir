import { css } from '@emotion/react'
import { Distinctions } from '@gamepark/nidavellir/cards/Distinctions'
import { Distinction, distinctions } from '@gamepark/nidavellir/material/Distinction'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import crown from '../images/table/crown.jpg'
import { getMe } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { smallTitleCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { Piece } from './Piece'
import { DistinctionWinner, useDistinction } from './useDistinction'
import { useDialogSize } from './useDialogSize'

/** The crown of the king, and below it what each majority wins, for whom */
export const DistinctionsDialog: FC<{ close?: () => void }> = ({ close }) => {
  const { t } = useTranslation()
  const { isPortrait } = useDialogSize()
  return (
    <GameDialog title={t('view.distinctions')} hint={t('help.majority')} close={close} css={crownCss}>
      <div css={isPortrait ? linesCss : columnsCss}>
        {distinctions.map((distinction) => (
          <Plaque key={distinction} distinction={distinction} />
        ))}
      </div>
    </GameDialog>
  )
}

const Plaque: FC<{ distinction: Distinction }> = ({ distinction }) => {
  const { t } = useTranslation()
  const { context } = useTable()
  const { isPortrait, width, height } = useDialogSize()
  const { counts, majority, winner, isOver } = useDistinction(distinction)
  const cardWidth = isPortrait ? Math.min(11, (height - 34) / 5 / 1.52) : Math.min(21, (width - 24) / 5, (height - 50) / 1.48)
  return (
    <section css={[plaqueCss, isPortrait && lineCss, winner !== undefined && wonCss]}>
      <Piece type={MaterialType.Distinction} itemId={distinction} width={cardWidth} />
      <div>
        <h3 css={smallTitleCss}>
          <img src={armyClasses[Distinctions[distinction].majorityOf].icon} alt="" css={iconCss} />
          {t(`distinction.title.${distinction}`)}
        </h3>
        <p css={textCss}>{t(`distinction.effect.${distinction}`)}</p>
        {!isOver && (
          <p css={[textCss, countsCss, isPortrait && leftCss]}>
            {counts.map(({ player, count }) => (
              <Count key={player} player={player} count={count} isBest={majority.includes(player)} />
            ))}
          </p>
        )}
        <div css={winnerCss}>
          <DistinctionWinner player={winner} isOver={isOver} isMe={winner === getMe(context) && context.player !== undefined} />
        </div>
      </div>
    </section>
  )
}

const Count: FC<{ player: PlayerId; count: number; isBest: boolean }> = ({ player, count, isBest }) => (
  <span css={isBest ? bestCss : otherCss}>
    {usePlayerName(player)} {count}
  </span>
)

const crownCss = css`
  background: linear-gradient(#2b3140b0, #2b3140e0), url(${crown}) center 20% / cover;
`

const columnsCss = css`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 1.4em;
`

const linesCss = css`
  display: grid;
  gap: 1em;
`

const plaqueCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.2em;
  padding: 1.4em 1em;
  border-radius: 0.6em;
  background: #0f1218b0;
  text-align: center;

  > div:last-child {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.7em;
  }
`

const lineCss = css`
  flex-direction: row;
  padding: 0.8em;
  text-align: left;

  > div {
    gap: 0.35em;
  }
`

const wonCss = css`
  box-shadow: inset 0 0 0 0.25em #d3951a;
`

const iconCss = css`
  height: 0.9em;
  margin-right: 0.3em;
  vertical-align: -0.1em;
  filter: brightness(0) invert(1);
`

const countsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 0.7em;
`

const leftCss = css`
  justify-content: flex-start;
`

/** At the bottom, whatever is above: they are all on the same line */
const winnerCss = css`
  margin-top: auto;
  font: bold max(2.6em, 14px) / 1.05 ${displayFont};
  color: ${colors.gold};
`

const bestCss = css`
  font-weight: bold;
`

const otherCss = css`
  opacity: 0.7;
`
