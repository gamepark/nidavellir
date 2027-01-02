import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { RulesDialog } from '@gamepark/react-game'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ClassScore } from '../material/rules/ClassScore'
import { HelpTitle } from '../material/rules/HelpParts'
import { useTable } from '../table/useTable'
import { ClassCards } from './ClassCards'
import { linkCss } from './linkCss'
import { ScoreDialog } from './ScoreDialog'

type ColumnDialogProps = { type: DwarfType; player: PlayerId; close: () => void }

/** One class in the army of a player: its rule, its ranks, its points and its cards. The other classes are one touch further */
export const ColumnDialog: FC<ColumnDialogProps> = ({ type, player, close }) => {
  const { t } = useTranslation()
  const { places } = useTable()
  const [isWholeScore, setWholeScore] = useState(false)
  if (isWholeScore) return <ScoreDialog player={player} close={close} back={() => setWholeScore(false)} />
  return (
    <RulesDialog open close={close}>
      <div css={[contentCss, places.isPortrait && portraitCss]}>
        <HelpTitle type={type}>{t(`dwarf-card.class.${type}`)}</HelpTitle>
        {type !== DwarfType.Neutral && <p>{t(`help.class.${type}`)}</p>}
        <ClassScore type={type} player={player} />
        {type !== DwarfType.Neutral && <ClassCards type={type} />}
        <button css={linkCss} onClick={() => setWholeScore(true)}>
          {t('help.score.whole')}
        </button>
      </div>
    </RulesDialog>
  )
}

const contentCss = css`
  width: 27em;
  box-sizing: border-box;
  padding: 0.9em 1.2em 1.2em;
  font-size: 2.8em;

  > h2 {
    margin: 0 1.6em 0.4em;
    font-size: 1.5em;
  }

  > p {
    margin: 0;
  }
`

const portraitCss = css`
  width: auto;
  font-size: 2.5em;
`
