import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { PlayMoveButton, useLegalMoves, usePlay, usePlayerId, usePlayerName, useRules } from '@gamepark/react-game'
import { MaterialMove } from '@gamepark/rules-api'
import { isEqual } from 'es-toolkit'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { getLastBids } from '../table/lastBids'

export const BidHeader = () => {
  const { t } = useTranslation()
  const play = usePlay()
  const rules = useRules<NidavellirRules>()!
  const player = usePlayerId()
  const players = rules.game.rule?.players ?? []
  const legalMoves = useLegalMoves<MaterialMove>()
  const lastMoves = player !== undefined && rules.isTurnToPlay(player) ? getLastBids(rules, player) : []

  if (lastMoves.length) {
    return (
      <Trans i18nKey="header.bid.pass" defaults="You must <0>place your last {coins, plural, one{coin} other{coins}}</0>" values={{ coins: lastMoves.length }}>
        <PlayMoveButton move={legalMoves.find((move) => isEqual(move, lastMoves[0]))} onPlay={() => lastMoves.length > 1 && play(lastMoves[1])} />
      </Trans>
    )
  }

  if (players.length === 1) {
    return <LastBidPlayer player={players[0]} />
  }

  return <>{t('header.bid.players')}</>
}

type LastBidPlayerProps = {
  player: PlayerId
}

export const LastBidPlayer: FC<LastBidPlayerProps> = ({ player }) => {
  const { t } = useTranslation()
  const name = usePlayerName(player)
  const playerId = usePlayerId()
  const me = playerId === player

  if (me) {
    return <>{t('header.bid.player.me')}</>
  }
  return <>{t('header.bid.player', { player: name })}</>
}
