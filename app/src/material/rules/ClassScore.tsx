import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { usePlayerId, usePlayerName } from '@gamepark/react-game'
import { MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { getCalculation } from '../../score/getCalculation'
import { getScores } from '../../score/getGain'
import { useTable } from '../../table/useTable'
import { colors, displayFont } from '../../theme/theme'
import { panelCss } from './HelpParts'

type ClassScoreProps = {
  type: DwarfType
  player: PlayerId
  /** The move that takes the card: its points are shown before and after */
  move?: MoveItem
}

/** The points of a class in the army of a player, on the scale of the class when it only depends on the number of ranks */
export const ClassScore: FC<ClassScoreProps> = ({ type, player, move }) => {
  const { t } = useTranslation()
  const { rules } = useTable()
  const me = usePlayerId()
  const name = usePlayerName(player)
  const [before, after] = move ? getScores(rules.game, move, player) : [new Score(rules.game, player)]
  const score = after ?? before
  const calculation = getCalculation(type, new Army(score.game, player), score)
  const ranks = new Army(rules.game, player).countGradesOfType(type)
  const nextRanks = after && new Army(after.game, player).countGradesOfType(type)
  const getPoints = scales[type]
  const first = Math.max(1, ranks - 2)
  return (
    <div css={panelCss}>
      {getPoints && (
        <table css={scaleCss}>
          <tbody>
            {[(count: number) => count, getPoints].map((getValue, row) => (
              <tr key={row}>
                <th>{t(row ? 'help.score' : 'help.ranks')}</th>
                {Array.from({ length: 6 }, (_, index) => first + index).map((count) => (
                  <td key={count} css={[count === ranks && currentCss, count === nextRanks && nextRanks !== ranks && nextCss]}>
                    {getValue(count)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p css={scoreCss}>
        <span>{player === me ? t('view.army.mine') : name}</span>
        {!!calculation && <span css={calculationCss}>{calculation}</span>}
        <b>{after ? t('hero.score', { before: before.get(type), after: after.get(type) }) : t('help.points', { score: before.get(type) })}</b>
      </p>
    </div>
  )
}

const scales: Partial<Record<DwarfType, (ranks: number) => number>> = {
  [DwarfType.Blacksmith]: (ranks) => (ranks * (ranks + 5)) / 2,
  [DwarfType.Hunter]: (ranks) => ranks * ranks
}

const scaleCss = css`
  width: 100%;
  margin-bottom: 0.4em;
  border-collapse: collapse;
  text-align: center;
  font-variant-numeric: tabular-nums;

  th {
    padding-right: 0.6em;
    text-align: left;
    font-size: 0.8em;
    font-weight: normal;
    opacity: 0.8;
  }

  td {
    width: 13%;
    padding: 0.15em 0;
  }

  tr:last-of-type td {
    font: bold 1.2em ${displayFont};
  }
`

const currentCss = css`
  background: #ffffff26;
`

const nextCss = css`
  background: ${colors.playable};
  color: #1d1506;
`

const scoreCss = css`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 0.8em;
  margin: 0;

  > b {
    margin-left: auto;
    color: ${colors.gold};
  }
`

const calculationCss = css`
  opacity: 0.75;
`
