import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Tavern, taverns } from '@gamepark/nidavellir/material/Tavern'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { layoutTransition, useLegalMoves, usePlayerName, useRules } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { CSSProperties, FC } from 'react'
import canvas from '../images/table/canvas.jpg'
import wood from '../images/table/wood.jpg'
import { getMe, getNextBid, getOpenTavern, getQueue, getSelectedCoin, getSignCoin, getShownPlayer, isBidding, isOverTavernsAsked, isRevealing, isShown, isTavernHidden } from '../locator/TableLayout'
import { useTranslation } from 'react-i18next'
import { colors, displayFont, steelCss } from '../theme/theme'
import { litCss, useTutorialLight } from '../tutorial/useTutorialLight'
import { fitName } from './fitName'
import { placeCss, tableTop } from './placeCss'
import { useTable } from './useTable'

/** Around the cards of the taverns: the chains of the signs, the table of the current one and the order of the turn */
export const Taverns: FC = () => {
  const { rules, player, context, places } = useTable()
  const light = useTutorialLight()
  const open = getOpenTavern(context)
  const queueRect = places.getQueue(context)
  // Every tavern without a coin of yours. The coin you touched can also take the place of another one. The tutorial only allows one place at a time
  const isSelecting = getSelectedCoin(context) !== undefined
  const moves = useLegalMoves<MoveItem>((move) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === LocationType.PlayerBoard)
  const isTarget = (tavern: Tavern) =>
    (isSelecting || !rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).player(player).locationId(tavern).length) &&
    (!rules.game.tutorial || moves.some(({ location }) => location.id === tavern))
  // The signs hold the coins of the player displayed
  const targets = open === undefined && isShown(player, context) && getNextBid(context) !== undefined ? taverns.filter(isTarget) : []
  const isCurrent = (tavern: Tavern) => tavern === open || targets.includes(tavern)
  // Until the first tavern opens, the three tables are there, and lit on a wide screen: the gold rings say where to bid
  const isLit = open === undefined && isBidding(context)
  const tray = places.getTray(context)
  const queue = queueRect ? getQueue(context) : []
  return (
    <>
      <CampPlace />
      {taverns.filter((tavern) => !isTavernHidden(tavern, context)).map((tavern) => {
        const { sign, area, isSignOnly } = places.getTavern(tavern, context)
        if (isSignOnly) return null
        return (
          <div key={tavern}>
            {!places.isPortrait &&
              [0.24, 0.76].map((side) => (
              <div key={side} css={[placeCss({ x: sign.x + sign.width * side - 0.3, y: tableTop, width: 0.6, height: sign.y - tableTop + 1.2 }), chainCss]} />
            ))}
            {isLit && !places.isPortrait && <div css={[placeCss({ x: sign.x - sign.width, y: tableTop, width: sign.width * 3, height: sign.height * 2 }), lanternCss, !isCurrent(tavern) && dimCss]} />}
            {/* Under a tavern that waits, its table fades out while the open one grows */}
            <div css={[placeCss(area), woodCss, light?.boards.includes(tavern) && litCss, isLit && targets.length > 0 && !isCurrent(tavern) && shadeCss, ((!isLit && !isCurrent(tavern)) || isOverTavernsAsked(context)) && hiddenCss]} />
          </div>
        )
      })}
      {targets
        .filter((tavern) => !isTavernHidden(tavern, context))
        .map((tavern) => (
          <div key={tavern} css={[placeCss(getMedallion(tavern, context)), targetCss]} />
        ))}
      {tray && <div css={[placeCss(tray), steelCss, trayCss, light?.hasTray && litCss, getShownPlayer(context) === getMe(context) && myTrayCss]} />}
      {queueRect && (
        <div css={[placeCss(queueRect), steelCss, light?.hasQueue && litCss]} style={{ '--coin': `${places.queueCoin.size}em`, '--top': `${places.queueCoin.top}em` } as CSSProperties}>
          {rules.players.map((player) => (
            <QueuePlayer
              key={player}
              player={player}
              index={queue.indexOf(player)}
              isDone={!isRevealing(context) && queue.indexOf(player) < queue.indexOf(rules.getActivePlayer()!)}
              width={queueRect.width / rules.players.length}
            />
          ))}
        </div>
      )}
    </>
  )
}

/** The canvas under the cards of the camp, and its sign that hangs like the others */
const CampPlace: FC = () => {
  const { t } = useTranslation()
  const { context, places } = useTable()
  const camp = places.getCamp(context)
  if (!camp) return null
  const { sign, area, title } = camp
  return (
    <>
      {!places.isPortrait &&
        [0.12, 0.88].map((side) => <div key={side} css={[placeCss({ x: sign.x + sign.width * side - 0.3, y: tableTop, width: 0.6, height: Math.max(0, sign.y - tableTop + 1.2) }), chainCss]} />)}
      {area && <div css={[placeCss(area), canvasCss]} />}
      {title && (
        <div css={[placeCss(title), campTitleCss]}>
          <span>{t('camp.or')}</span>
        </div>
      )}
    </>
  )
}

const getMedallion = (tavern: Tavern, context: Parameters<typeof getSignCoin>[1]) => {
  const { x, y, size } = getSignCoin(tavern, context)
  return { x: x - size / 2, y: y - size / 2, width: size, height: size }
}

const QueuePlayer: FC<{ player: PlayerId; index: number; isDone: boolean; width: number }> = ({ player, index, isDone, width }) => {
  const rules = useRules<NidavellirRules>()!
  const name = usePlayerName(player)
  return (
    <div css={[queuePlayerCss, rules.getActivePlayer() === player && activeCss, isDone && doneCss]} style={{ width: `${width}em`, transform: `translateX(${index * width}em)` }}>
      <span style={{ fontSize: `${fitName(name, width - 1, 2.4)}em` }}>{name}</span>
    </div>
  )
}

const chainCss = css`
  background: repeating-linear-gradient(#0d0f12 0 0.45em, ${colors.bronze} 0.45em 1em);
  pointer-events: none;
`

const woodCss = css`
  background: url(${wood}) 0 0 / auto 100%;
  border-radius: 0.4em;
  box-shadow:
    0 0.5em 1.4em ${colors.shadow},
    inset 0 0 0 0.2em ${colors.ink},
    inset 0 0 3em #1a0f08b0;
  pointer-events: none;
`

const hiddenCss = css`
  opacity: 0;
`

const canvasCss = css`
  background: url(${canvas}) center / cover;
  border-radius: 0.8em;
  box-shadow:
    0 0.5em 1.4em ${colors.shadow},
    inset 0 0 2.4em #4a3a2490;
  pointer-events: none;
`

const campTitleCss = css`
  ${steelCss};
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;

  > span {
    font: bold 2.4em/1 ${displayFont};
  }
`

const lanternCss = css`
  background: radial-gradient(closest-side, #ffb347b0, #e2782a50 45%, transparent);
  pointer-events: none;
`

const dimCss = css`
  opacity: 0.55;
`

const shadeCss = css`
  filter: brightness(0.8);
`

/** The coins to bid lie here */
const trayCss = css`
  border-radius: 1em;
  pointer-events: none;
`

const myTrayCss = css`
  box-shadow:
    0 0.6em 2em #000c,
    0 0 4em #f0b93c40,
    inset 0 0 0 0.2em ${colors.bronze},
    inset 0 0 3em ${colors.shadow};
`

const doneCss = css`
  opacity: 0.5;
`

const targetCss = css`
  border-radius: 50%;
  transform: translateZ(0.25em);
  pointer-events: none;
  box-shadow:
    0 0 0 0.45em ${colors.playable},
    0 0 0 0.65em #1d1506;
`

/** The name is whole, under the coin. It slides with it when the order changes: same duration as the pieces of the framework */
const queuePlayerCss = css`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  box-sizing: border-box;
  transition: ${layoutTransition(['transform'])};
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 0.4em;
  line-height: 1;
  white-space: nowrap;
  font-family: ${displayFont};
  font-weight: bold;
`

/** A ring around the coin of the player who is choosing */
const activeCss = css`
  color: ${colors.gold};

  &:before {
    content: '';
    position: absolute;
    left: calc(50% - var(--coin) / 2);
    top: var(--top);
    width: var(--coin);
    height: var(--coin);
    border-radius: 50%;
    box-shadow:
      0 0 0 0.4em ${colors.playable},
      0 0 1.8em 0.5em #f0b93cb0;
  }
`
