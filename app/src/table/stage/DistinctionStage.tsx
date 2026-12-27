import { css } from '@emotion/react'
import { Distinction, distinctions } from '@gamepark/nidavellir/material/Distinction'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import crown from '../../images/table/crown.jpg'
import { cardRatio, getMe } from '../../locator/TableLayout'
import { distinctionDescription } from '../../material/DistinctionCardDescription'
import { displayFont } from '../../theme/theme'
import { placeCss } from '../placeCss'
import { useTable } from '../useTable'
import { DistinctionWinner, useDistinction } from './useDistinction'
import { CloseButton, depthCss, portraitTitleCss, Slab, textDepthCss, titleCss } from './Slab'

/** The crown of the king, and below it what each majority wins, for whom */
export const DistinctionStage: FC = () => {
  const { t } = useTranslation()
  const { places } = useTable()
  const { table, isPortrait } = places
  const { crown: crownPlace } = places.stage.distinctions
  const screen = { x: table.xMin, y: table.yMin, width: table.xMax - table.xMin, height: table.yMax - table.yMin }
  return (
    <>
      <div css={[placeCss(screen), depthCss, nightCss]} />
      <div css={[placeCss(crownPlace), depthCss, crownCss, isPortrait && portraitCrownCss]} style={{ backgroundPosition: `0 ${-crownPlace.width * (isPortrait ? 0.133 : 0.205)}em` }} />
      <div css={[placeCss({ x: isPortrait ? 1.6 : 3.1, y: table.yMin + (isPortrait ? 1.6 : 2.6), width: 50, height: 5 }), textDepthCss]}>
        <h2 css={[titleCss, isPortrait && portraitTitleCss]}>{t('view.distinctions')}</h2>
      </div>
      {distinctions.map((distinction, index) => (
        <Plaque key={distinction} distinction={distinction} index={index} />
      ))}
      <CloseButton rect={screen} />
    </>
  )
}

const Plaque: FC<{ distinction: Distinction; index: number }> = ({ distinction, index }) => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const { isPortrait } = places
  const rect = places.stage.distinctions.getPlaque(index)
  const card = places.stage.distinctions.getCard(index)
  const { counts, majority, owner, winner, isOver } = useDistinction(distinction)
  return (
    <>
      <Slab rect={rect} isGold={winner !== undefined} />
      {owner !== undefined && (
        <img
          src={distinctionDescription.images[distinction]}
          alt=""
          css={[placeCss({ x: card.x - card.size / 2, y: card.y - (card.size * cardRatio) / 2, width: card.size, height: card.size * cardRatio }), textDepthCss, wonCss]}
        />
      )}
      <div css={[placeCss(isPortrait ? { ...rect, x: card.x + card.size / 2 + 1.5, width: rect.width - card.size - 4 } : { ...rect, y: card.y + (card.size * cardRatio) / 2, height: 27 }), textDepthCss, textCss, isPortrait && portraitTextCss]}>
        <h3>{t(`distinction.title.${distinction}`)}</h3>
        <p>{t(`distinction.effect.${distinction}`)}</p>
        {!isOver && (
          <p css={[countsCss, isPortrait && portraitCountsCss]}>
            {counts.map(({ player, count }) => (
              <Count key={player} player={player} count={count} isBest={majority.includes(player)} />
            ))}
          </p>
        )}
        <DistinctionWinner player={winner} isOver={isOver} isMe={winner === getMe(context) && context.player !== undefined} />
      </div>
    </>
  )
}

const Count: FC<{ player: PlayerId; count: number; isBest: boolean }> = ({ player, count, isBest }) => (
  <span css={isBest ? bestCss : otherCss}>
    {usePlayerName(player)} {count}
  </span>
)

const nightCss = css`
  background: radial-gradient(#4e5151, #2b3134 45%, #1b1f22);
`

const crownCss = css`
  background: url(${crown}) no-repeat;
  background-size: 100% auto;
  filter: brightness(0.6) contrast(1.1);
  mask: radial-gradient(48% 42% at 50% 24%, #000 25%, transparent);
  pointer-events: none;
`

const portraitCrownCss = css`
  mask: radial-gradient(75% 40% at 50% 22%, #000 30%, transparent);
`

const wonCss = css`
  border-radius: 5% / 3.4%;
  box-shadow: 0 0.3em 0.8em #000a;
`

const textCss = css`
  padding: 0 1.2em;
  text-align: center;
  font-size: 1em;
  color: #f0ede5;
  pointer-events: none;

  > h3 {
    margin: 0.5em 0 0.15em;
    font: bold 3em/1 ${displayFont};
  }

  > p {
    margin: 0;
    font-size: 1.9em;
    line-height: 1.25;
    min-height: 2.5em;
  }

  > strong {
    display: block;
    margin-top: 0.45em;
    font: bold 2.8em/1.05 ${displayFont};
  }
`

const portraitTextCss = css`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0;
  text-align: left;

  > h3 {
    margin: 0;
    font-size: 2.8em;
  }

  > p {
    min-height: 0;
    margin-top: 0.15em;
    line-height: 1.15;
  }

  > strong {
    margin-top: 0.2em;
    font-size: 2.4em;
  }
`

const countsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 0.7em;
`

const portraitCountsCss = css`
  justify-content: flex-start;
`

const bestCss = css`
  font-weight: bold;
`

const otherCss = css`
  opacity: 0.65;
`
