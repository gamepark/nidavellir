import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { ScoringDescription, ScoringSum } from '@gamepark/react-game'
import { Trans } from 'react-i18next'
import { armyColumns } from '../locator/TableLayout'
import { ScoreLabel } from './ScoreLabel'

const coins = 'coins'
const total = 'total'
type ScoreKey = DwarfType | typeof coins | typeof total

const getPoints = (key: DwarfType | typeof coins, score: Score) => (key === coins ? score.coinsTotal : score.get(key))

/** One line per class of the army, then the coins: the points are counted in front of the players */
export class NidavellirScoring implements ScoringDescription<PlayerId, NidavellirRules, ScoreKey> {
  revealResult = true

  getScoringKeys(): ScoreKey[] {
    return [...armyColumns, coins, total]
  }

  isScoringTotal(key: ScoreKey) {
    return key === total
  }

  getScoringHeader(key: ScoreKey) {
    if (key === total) {
      return (
        <strong>
          <Trans i18nKey="scoring.total" defaults="Total" />
        </strong>
      )
    }
    return <ScoreLabel type={key === coins ? undefined : key} />
  }

  getScoringPlayerData(key: ScoreKey, player: PlayerId, rules: NidavellirRules) {
    const score = new Score(rules.game, player)
    if (key !== total) return getPoints(key, score)
    return (
      <strong css={totalCss}>
        <ScoringSum values={[...armyColumns, coins as typeof coins].map((line) => getPoints(line, score))} />
      </strong>
    )
  }
}

const totalCss = css`
  font-size: 1.3em;
`
