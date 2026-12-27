import { css } from '@emotion/react'
import { Card, CardId, isArtefact, isAse, isGiant, isHero, isMercenary, isValkyrie } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { usePlayerName } from '@gamepark/react-game'
import { FC, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { distinctionDescription } from '../material/DistinctionCardDescription'
import { CardTokens } from '../material/tokens/CardTokens'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { CardFace } from './CardFace'
import { smallTitleCss, textCss } from './dialogCss'
import { GameDialog } from './GameDialog'
import { useDialogSize } from './useDialogSize'

const families: [string, (card: Card) => boolean][] = [
  ['heroes', isHero],
  ['artefacts', isArtefact],
  ['mercenaries', isMercenary],
  ['ases', isAse],
  ['giants', isGiant],
  ['valkyries', isValkyrie]
]

/** These giants give something at once, and nothing at the end */
const withoutPoints = [Card.Thrivaldi, Card.Skymir, Card.Hrungnir]

/** With an expansion, the command zone holds many cards: each family apart, with its tokens and what each card is worth now */
export const CommandDialog: FC<{ player: PlayerId; close: () => void }> = ({ player, close }) => {
  const { t } = useTranslation()
  const { rules, player: me } = useTable()
  const { isPortrait, width } = useDialogSize()
  const name = usePlayerName(player)
  const score = new Score(rules.game, player)
  const zone = rules.material(MaterialType.Card).location(LocationType.CommandZone).player(player)
  const distinctions = rules.material(MaterialType.Distinction).location(LocationType.CommandZone).player(player)
  const cardWidth = isPortrait ? (width - 4.2) / 4 : 15.4
  const getPoints = (card: Card) => {
    if (isMercenary(card)) return t('command.waiting')
    if (isArtefact(card)) return t('help.points', { score: score.getArtefact(card) })
    if (isHero(card) || withoutPoints.includes(card)) return undefined
    return t('help.points', { score: score.getMythology(card) })
  }
  const total = score.get(DwarfType.Neutral) + score.artefacts + score.mythology
  return (
    <GameDialog title={player === me ? t('command.mine') : t('command.other', { player: name })} hint={<b css={totalCss}>{t('help.points', { score: total })}</b>} close={close}>
      {!zone.length && !distinctions.length && <p css={textCss}>{t('command.empty')}</p>}
      <div css={familiesCss}>
        {families.map(([family, isMember]) => {
          const cards = zone.id(({ front }: CardId) => front !== undefined && isMember(front)).sort((card) => card.location.x!)
          const own = family === 'heroes' ? distinctions.getItems<Distinction>() : []
          if (!cards.length && !own.length) return null
          return (
            <section key={family}>
              <h3 css={smallTitleCss}>{t(`command.${family}`)}</h3>
              <div>
                {cards.entries.map(([index, item]) => {
                  const front = (item.id as CardId).front!
                  const captured = score.getCaptured(front).getItem<CardId>()?.id.front
                  return (
                    <Place key={index} label={getPoints(front)}>
                      <CardFace card={front} width={cardWidth}>
                        <CardTokens index={index} width={cardWidth} />
                      </CardFace>
                      {captured !== undefined && <CardFace card={captured} width={cardWidth * 0.45} css={capturedCss} />}
                    </Place>
                  )
                })}
                {own.map(({ id }) => (
                  <Place key={id}>
                    <img src={distinctionDescription.images[id]} alt={t(`distinction.title.${id}`)} css={distinctionCss} style={{ width: `${cardWidth}em` }} />
                  </Place>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </GameDialog>
  )
}

const Place: FC<{ label?: string; children: ReactNode }> = ({ label, children }) => (
  <figure css={placeCss}>
    {children}
    {label && <figcaption>{label}</figcaption>}
  </figure>
)

const totalCss = css`
  color: ${colors.gold};
`

const familiesCss = css`
  display: flex;
  flex-wrap: wrap;
  gap: 2em 3.4em;

  > section {
    display: grid;
    align-content: start;
    gap: 1em;

    > div {
      display: flex;
      flex-wrap: wrap;
      gap: 1.4em;
    }
  }
`

const placeCss = css`
  position: relative;
  margin: 0;
  text-align: center;

  > figcaption {
    margin-top: 0.4em;
    font: bold max(2.2em, 12px) / 1.1 ${displayFont};
  }
`

/** On the corner of the giant who keeps it */
const capturedCss = css`
  && {
    position: absolute;
    right: -0.5em;
    top: 9em;
  }
`

const distinctionCss = css`
  display: block;
  border-radius: 5% / 3.4%;
  box-shadow: 0 0.3em 0.9em #0009;
`
