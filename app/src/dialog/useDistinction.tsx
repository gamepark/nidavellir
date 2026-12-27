import { Distinctions } from '@gamepark/nidavellir/cards/Distinctions'
import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getSeat } from '../locator/TableLayout'
import { useTable } from '../table/useTable'

/** How many ranks everyone has for a distinction, and who wins it */
export const useDistinction = (distinction: Distinction) => {
  const { rules, context } = useTable()
  const type = Distinctions[distinction].majorityOf
  const { location } = rules.material(MaterialType.Distinction).id(distinction).getItem()!
  const owner = location.type === LocationType.CommandZone ? location.player : undefined
  // Once the first age is over, the grades of the second one change nothing
  const isOver = owner !== undefined || rules.remind(Memory.Round) > (rules.players.length > 3 ? 3 : 4)
  const counts = rules.players
    .map((player: PlayerId) => ({ player, count: new Army(rules.game, player).countGradesOfType(type, true) }))
    .sort((a, b) => getSeat(a.player, context) - getSeat(b.player, context))
  const majority = new Army(rules.game, rules.players[0]).getPlayersWithMajority(type)
  const winner = isOver ? owner : majority.length === 1 ? majority[0] : undefined
  return { type, counts, majority, owner, winner, isOver }
}

export const DistinctionWinner: FC<{ player?: PlayerId; isOver: boolean; isMe: boolean }> = ({ player, isOver, isMe }) => {
  const { t } = useTranslation()
  const name = usePlayerName(player)
  const key = isOver ? (player === undefined ? 'distinction.lost' : 'distinction.won') : player === undefined ? 'distinction.tie' : 'distinction.for'
  return <strong>{t(isMe ? `${key}.me` : key, { player: name })}</strong>
}
