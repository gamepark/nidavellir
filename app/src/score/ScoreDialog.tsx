import { css } from '@emotion/react'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RulesDialog, usePlayerName } from '@gamepark/react-game'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { armyColumns } from '../locator/TableLayout'
import { useTable } from '../table/useTable'
import { colors, displayFont } from '../theme/theme'
import { ArmiesDialog } from './ArmiesDialog'
import { ClassCards } from './ClassCards'
import { getCalculation } from './getCalculation'
import { linkCss } from './linkCss'
import { ScoreLabel } from './ScoreLabel'

/** Where the points of a player come from, with the calculation of each class. It follows the dialog of a class */
export const ScoreDialog: FC<{ player: PlayerId; close: () => void; back: () => void }> = ({ player, close, back }) => {
  const { t } = useTranslation()
  const { rules, places } = useTable()
  const [isComparing, setComparing] = useState(false)
  const name = usePlayerName(player)
  const score = new Score(rules.game, player)
  const army = new Army(rules.game, player)
  if (isComparing) return <ArmiesDialog close={close} back={() => setComparing(false)} />
  return (
    <RulesDialog open close={close} back={back}>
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
            {(['artefacts', 'mythology'] as const)
              .filter((line) => rules.remind(line === 'artefacts' ? Memory.Thingvellir : Memory.Idavoll))
              .map((line) => (
                <tr key={line}>
                  <th>
                    <ScoreLabel type={line} />
                  </th>
                  <td />
                  <td>{score[line]}</td>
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
        <div>
          <ClassCards />
          <button css={linkCss} onClick={() => setComparing(true)}>
            {t('view.armies')}
          </button>
        </div>
      </div>
    </RulesDialog>
  )
}

const contentCss = css`
  padding: 2.4em 3em;

  display: grid;
  grid-template-columns: auto auto;
  align-items: start;

  > h2 {
    grid-column: 1 / -1;
    /* Between the arrow and the cross */
    margin: 0 2em 0.4em max(1.2em, 34px);
    font: bold 4.4em/1.1 ${displayFont};
  }

  > table {
    border-collapse: collapse;
    font-size: 2.8em;
  }

  /* The cards of the game are beside the points on a wide screen, under them on a vertical one */
  > div {
    margin-left: 1.6em;
    font-size: 2.4em;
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
    border-top: 0.08em solid ${colors.bronze};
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
  grid-template-columns: auto;

  > div {
    margin: 1em 0 0;
  }

  > table {
    width: 100%;
    font-size: 2.4em;
  }

  td {
    padding-left: 0.6em;
  }
`
