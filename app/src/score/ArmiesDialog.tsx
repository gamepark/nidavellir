import { css } from '@emotion/react'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { usePlayerName } from '@gamepark/react-game'
import { FC, Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { GameDialog } from '../dialog/GameDialog'
import { getMe } from '../locator/TableLayout'
import { fitName } from '../table/fitName'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { armyClasses } from './armyClasses'

/** The armies side by side: the ranks and the points of every player, class by class */
export const ArmiesDialog: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const armies = rules.players.map((player) => ({ player, army: new Army(rules.game, player), score: new Score(rules.game, player) }))
  // The points of the cards outside the classes: neutral heroes, artefacts and mythology
  const getOthers = (score: Score) => score.get(DwarfType.Neutral) + score.artefacts + score.mythology
  const most = dwarfTypes.map((type) => Math.max(1, ...armies.map(({ army }) => army.countGradesOfType(type))))
  return (
    <GameDialog title={t('view.armies.title')} hint={t('view.armies.help')}>
      <div css={[gridCss, places.isPortrait && portraitCss]}>
        <span />
        {[...dwarfTypes, DwarfType.Neutral].map((type) => (
          <span key={type} css={headCss} style={{ background: armyClasses[type].color }}>
            <img src={armyClasses[type].icon} alt={t(`dwarf-card.class.${type}`)} css={type !== DwarfType.Neutral && whiteCss} />
          </span>
        ))}
        {armies.map(({ player, army, score }) => (
          <Fragment key={player}>
            <Name player={player} isMe={player === getMe(context)} />
            {dwarfTypes.map((type, index) => {
              const ranks = army.countGradesOfType(type)
              return (
                <span key={type} css={[cellCss, ranks === most[index] && mostCss]}>
                  <small>×{ranks}</small>
                  <b>{score.get(type)}</b>
                </span>
              )
            })}
            <span css={cellCss}>
              <b>{getOthers(score)}</b>
            </span>
          </Fragment>
        ))}
      </div>
    </GameDialog>
  )
}

const Name: FC<{ player: PlayerId; isMe: boolean }> = ({ player, isMe }) => {
  const { places } = useTable()
  const name = usePlayerName(player)
  return (
    <span css={[nameCss, isMe && meCss]}>
      <span style={{ fontSize: `${fitName(name, places.isPortrait ? 5.2 : 6.2, 1.1)}em` }}>{name}</span>
    </span>
  )
}

const gridCss = css`
  display: grid;
  grid-template-columns: 6.4em repeat(6, minmax(2.3em, 4em));
  gap: 0.25em;
  font-size: 3.2em;
`

const portraitCss = css`
  grid-template-columns: 5.4em repeat(6, 1fr);
  font-size: 2.5em;
`

const headCss = css`
  padding: 0.3em 0;

  > img {
    display: block;
    height: 1.4em;
    margin: 0 auto;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`

const nameCss = css`
  display: flex;
  align-items: center;
  white-space: nowrap;
  font-family: ${displayFont};
  font-weight: bold;
`

const meCss = css`
  color: ${colors.gold};
`

const cellCss = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.35em 0;
  background: #0b0e1599;
  font-family: ${displayFont};
  line-height: 1.1;

  > small {
    font-size: 0.85em;
    opacity: 0.8;
  }

  > b {
    font-size: 1.3em;
  }
`

const mostCss = css`
  box-shadow: inset 0 0 0 0.12em ${colors.gold};

  > small {
    color: ${colors.gold};
    opacity: 1;
  }
`
