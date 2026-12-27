import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { RulesDialog, usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { armyColumns } from '../locator/TableLayout'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { ScoreLabel } from './ScoreLabel'

/** Where the points of a player come from, with the calculation of each class */
export const ScoreDialog: FC<{ player: PlayerId; close: () => void }> = ({ player, close }) => {
  const { t } = useTranslation()
  const { rules, places } = useTable()
  const name = usePlayerName(player)
  const score = new Score(rules.game, player)
  const army = new Army(rules.game, player)
  return (
    <RulesDialog open close={close}>
      <div css={[contentCss, places.isPortrait && portraitCss]}>
        <h2>{name}</h2>
        <table>
          <tbody>
            {armyColumns.map((type) => (
              <tr key={type}>
                <th>
                  <ScoreLabel type={type} />
                </th>
                <td>{getCalculation(type, army, score)}</td>
                <td>{score.get(type)}</td>
              </tr>
            ))}
            <tr>
              <th>
                <ScoreLabel />
              </th>
              <td />
              <td>{score.coinsTotal}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th>{t('scoring.total')}</th>
              <td />
              <td>{score.score}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </RulesDialog>
  )
}

/** In figures only: the rules of each class are in the help of its cards */
const getCalculation = (type: DwarfType, army: Army, score: Score) => {
  const grades = army.countGradesOfType(type)
  switch (type) {
    case DwarfType.Blacksmith:
      if (grades < 2) return undefined
      return grades > 4 ? `3 + 4 + … + ${grades + 2}` : Array.from({ length: grades }, (_, index) => index + 3).join(' + ')
    case DwarfType.Hunter:
      return grades > 1 ? `${grades} × ${grades}` : undefined
    case DwarfType.Miner:
      return grades > 1 ? `${army.sumGradesOfType(type)} × ${grades}` : undefined
    case DwarfType.Warrior:
      // The majority brings the value of the best coin
      return score.warriorMajority ? `${score.warrior - score.warriorMajority} + ${score.warriorMajority}` : undefined
    default:
      return undefined
  }
}

const contentCss = css`
  padding: 2.4em 3em;

  > h2 {
    margin: 0 2em 0.4em 0;
    font: bold 4.4em/1.1 ${displayFont};
  }

  > table {
    border-collapse: collapse;
    font-size: 2.8em;
  }

  th {
    font-weight: normal;
    text-align: left;
    padding: 0.3em 0;
  }

  td {
    padding-left: 1em;
    text-align: right;
    white-space: nowrap;
    color: #b9bec4;
  }

  td:last-of-type {
    color: ${colors.text};
    font: bold 1.3em/1 ${displayFont};
    min-width: 1.5em;
  }

  tfoot th,
  tfoot td {
    border-top: 0.08em solid #a58a5c;
    font-weight: bold;
    padding-top: 0.5em;
  }

  tfoot td:last-of-type {
    color: ${colors.gold};
    font-size: 1.7em;
  }
`

/** The dialog has the width of the screen */
const portraitCss = css`
  padding: 2em;

  > table {
    width: 100%;
    font-size: 2.4em;
  }

  td {
    padding-left: 0.6em;
  }
`
