import { css } from '@emotion/react'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Avatar, PlayerTimer, usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { getMe, getOpenView, getShownPlayer, isArmyAsked, isTreasureBeside, isWholeArmy, View } from '../locator/TableLayout'
import { colors, displayFont, steelCss } from '../theme/theme'
import { fitName } from './fitName'
import { placeCss } from './placeCss'
import { useChangeView, useTable } from './useTable'

/** Each player: their avatar, their gem, their name, their points and their time. A click shows their army, whole if you were already looking at a whole one */
export const PlayerPanels: FC = () => {
  const { rules, context, places } = useTable()
  // On a wide screen, the treasure takes their place
  if (!places.isPortrait && isTreasureBeside(context)) return null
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
  const name = usePlayerName(player)
  const me = getMe(context)
  const { isPortrait } = places
  const rect = places.getPanel(player, context)
  // Yours is always the one displayed when nobody asked for another
  const shown = getShownPlayer(context) === player && (isArmyAsked(context) || (!isPortrait && getOpenView(context) === undefined))
  return (
    <button
      css={[placeCss(rect), steelCss, panelCss, isPortrait && portraitPanelCss, shown && shownCss, rules.isTurnToPlay(player) && activeCss]}
      aria-pressed={shown}
      onClick={() => changeView(shown ? me : isWholeArmy(context) ? View.WholeArmy + player : player === me ? View.MyArmy : player)}
    >
      <Avatar playerId={player} css={[avatarCss, isPortrait && portraitAvatarCss]} speechBubble={!isPortrait} />
      <span css={nameCss} style={{ fontSize: `${isPortrait ? fitName(name, rect.width - 1, 1.9) : fitName(name, 13.5, 2.3)}em` }}>
        {name}
      </span>
      <b>{rules.getScore(player)}</b>
      <PlayerTimer playerId={player} css={timerCss} />
    </button>
  )
}

const panelCss = css`
  display: grid;
  grid-template: 1fr 1.25fr / 6em 1fr auto;
  column-gap: 1.6em;
  align-items: center;
  justify-items: start;
  border: 0;
  padding: 0.8em 1em 0.6em 0.9em;
  line-height: 1;
  white-space: nowrap;
  font-family: ${displayFont};
  font-weight: bold;
  cursor: pointer;

  > b {
    grid-area: 2 / 2;
    font-size: 4em;
  }
`

const nameCss = css`
  grid-area: 1 / 2 / 2 / 4;
`

const avatarCss = css`
  grid-area: 1 / 1 / 3 / 2;
  position: relative;
  width: 6em;
  height: 6em;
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
  padding: 0.3em 0.5em;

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
  box-shadow: inset 0 0 0 0.2em #a58a5c;
`

const activeCss = css`
  box-shadow:
    0 0 0 0.4em ${colors.playable},
    0 0 2em 0.4em #f0b93c99;
`
