import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { ScoringDescription, ScoringSum } from '@gamepark/react-game'
import { Trans } from 'react-i18next'
import { armyColumns } from '../locator/TableLayout'
import { ExpansionLine, ScoreLabel } from './ScoreLabel'
import { VictoryTitle } from './VictoryTitle'

const coins = 'coins'
const total = 'total'
type ScoreLine = DwarfType | ExpansionLine | typeof coins
type ScoreKey = ScoreLine | typeof total

const getPoints = (key: ScoreLine, score: Score) => {
  if (key === coins) return score.coinsTotal
  return key === 'artefacts' || key === 'mythology' ? score[key] : score.get(key)
}

/** One more line for each expansion played */
export const getScoreLines = (rules: NidavellirRules): ScoreLine[] => [
  ...armyColumns,
  ...(rules.remind(Memory.Thingvellir) ? (['artefacts'] as const) : []),
  ...(rules.remind(Memory.Idavoll) ? (['mythology'] as const) : []),
  coins
]

/** One line per class of the army, then the coins: the points are counted in front of the players */
export class NidavellirScoring implements ScoringDescription<PlayerId, NidavellirRules, ScoreKey> {
  revealResult = true
  ResultDialogHeader = VictoryTitle

  getScoringKeys(rules: NidavellirRules): ScoreKey[] {
    return [...getScoreLines(rules), total]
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
        <ScoringSum values={getScoreLines(rules).map((line) => getPoints(line, score))} />
      </strong>
    )
  }
}

const totalCss = css`
  font-size: 1.3em;
`
