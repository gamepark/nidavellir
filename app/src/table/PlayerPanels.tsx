import { css } from '@emotion/react'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Avatar, PlayerTimer, usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getMe, getOpenView, getShownPlayer, isArmyAsked, isWholeArmy, View } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { colors, displayFont, steelCss } from '../theme/theme'
import { litCss, useTutorialLight } from '../tutorial/useTutorialLight'
import { fitName } from './fitName'
import { GainBubble } from './GainBubble'
import { placeCss } from './placeCss'
import { useChangeView, useCloseView, useTable } from './useTable'

/** Each player: their avatar, their gem, their name, their points, their time and their ranks in each class. A click shows their army, whole if you were already looking at a whole one */
export const PlayerPanels: FC = () => {
  const { rules } = useTable()
  return (
    <>
      {rules.players.map((player) => (
        <Panel key={player} player={player} />
      ))}
    </>
  )
}

const Panel: FC<{ player: PlayerId }> = ({ player }) => {
  const { rules, context, places } = useTable()
  const changeView = useChangeView()
  const closeView = useCloseView()
  const light = useTutorialLight()
  const name = usePlayerName(player)
  const me = getMe(context)
  const { isPortrait } = places
  const rect = places.getPanel(player, context)
  // Yours is always the one displayed when nobody asked for another
  const shown = getShownPlayer(context) === player && (isArmyAsked(context) || (!isPortrait && getOpenView(context) === undefined))
  return (
    <button
      css={[placeCss(rect), steelCss, panelCss, isPortrait && portraitPanelCss, shown && shownCss, rules.isTurnToPlay(player) && activeCss, light?.opponent === player && litCss]}
      aria-pressed={shown}
      onClick={() => shown ? closeView() : changeView(isWholeArmy(context) ? View.WholeArmy + player : player === me ? View.MyArmy : player)}
    >
      <Avatar playerId={player} css={[avatarCss, isPortrait && portraitAvatarCss]} speechBubble={!isPortrait} />
      <span css={nameCss} style={{ fontSize: `${isPortrait ? fitName(name, rect.width - 1, 1.9) : fitName(name, 13.5, 2.3)}em` }}>
        {name}
      </span>
      <b>
        {rules.getScore(player)}
        <GainBubble value={rules.getScore(player)} narrow={isPortrait} />
      </b>
      <PlayerTimer playerId={player} css={timerCss} />
      <Ranks player={player} />
    </button>
  )
}

/** To compare the armies at a glance */
const Ranks: FC<{ player: PlayerId }> = ({ player }) => {
  const { t } = useTranslation()
  const { rules, places } = useTable()
  const army = new Army(rules.game, player)
  return (
    <div css={[ranksCss, places.isPortrait && portraitRanksCss]}>
      {dwarfTypes.map((type) => (
        <i key={type} style={{ backgroundColor: armyClasses[type].color }} title={t(`dwarf-card.class.${type}`)}>
          {army.countGradesOfType(type)}
          </i>
      ))}
    </div>
  )
}

const ranksCss = css`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.2em;
  display: grid;
  grid-template-columns: repeat(5, 1fr);

  > i {
    display: flex;
    align-items: center;
    justify-content: center;
    font-style: normal;
    font-size: 1.9em;
    color: white;
  }
`

const portraitRanksCss = css`
  height: 1.9em;

  > i {
    font-size: 1.65em;
  }
`

const panelCss = css`
  display: grid;
  grid-template: 2.4em 1fr / 5.8em 1fr auto;
  column-gap: 1.6em;
  align-items: center;
  justify-items: start;
  border: 0;
  padding: 0.45em 1em 2.5em 0.8em;
  line-height: 1;
  white-space: nowrap;
  font-family: ${displayFont};
  font-weight: bold;
  cursor: pointer;

  > b {
    grid-area: 2 / 2;
    position: relative;
    font-size: 3.5em;
  }
`

const nameCss = css`
  grid-area: 1 / 2 / 2 / 4;
`

const avatarCss = css`
  grid-area: 1 / 1 / 3 / 2;
  position: relative;
  width: 5.6em;
  height: 5.6em;
  border-radius: 50%;
`

const timerCss = css`
  grid-area: 2 / 3;
  align-self: end;
  font-size: 1.8em;
  padding-bottom: 0.2em;
`

/** The name on the whole width, above */
const portraitPanelCss = css`
  grid-template: 2.4em 1fr auto / 4.2em 1fr;
  column-gap: 0.4em;
  padding: 0.3em 0.5em 2.1em;

  > b {
    grid-area: 2 / 2;
    justify-self: center;
    font-size: 3.1em;
  }

  > span:first-of-type {
    grid-area: 1 / 1 / 2 / 3;
  }

  > span:last-of-type:not(:first-of-type) {
    grid-area: 3 / 2;
    justify-self: center;
    font-size: 1.4em;
    padding: 0;
  }
`

const portraitAvatarCss = css`
  grid-area: 2 / 1 / 4 / 2;
  width: 4.6em;
  height: 4.6em;
`

const shownCss = css`
  box-shadow: inset 0 0 0 0.2em ${colors.bronze};
`

const activeCss = css`
  box-shadow:
    0 0 0 0.4em ${colors.playable},
    0 0 2em 0.4em #f0b93c99;
`
