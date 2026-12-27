import { css } from '@emotion/react'
import { Distinctions } from '@gamepark/nidavellir/cards/Distinctions'
import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { MaterialHelpProps, usePlayerId, usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { DistinctionWinner, useDistinction } from '../../table/stage/useDistinction'
import { colors } from '../../theme/theme'
import { FullRule, HelpTitle, panelCss } from './HelpParts'

export const DistinctionHelp: FC<MaterialHelpProps> = ({ item }) => {
  const { t } = useTranslation()
  const me = usePlayerId()
  const distinction: Distinction = item.id
  const { counts, majority, winner, isOver } = useDistinction(distinction)
  return (
    <>
      <HelpTitle type={Distinctions[distinction].majorityOf}>{t(`distinction.title.${distinction}`)}</HelpTitle>
      <p>{t(`distinction.effect.${distinction}`)}</p>
      <div css={panelCss}>
        {!isOver && (
          <>
            <p css={conditionCss}>{t('help.majority')}</p>
            {counts.map(({ player, count }) => (
              <Rank key={player} player={player} count={count} isBest={count > 0 && majority.includes(player)} />
            ))}
          </>
        )}
        <p css={winnerCss}>
          <DistinctionWinner player={winner} isOver={isOver} isMe={winner !== undefined && winner === me} />
        </p>
      </div>
      <FullRule>
        <p>{t(`rule.distinction.${distinction}`)}</p>
        <p>{t('rule.end-age-1')}</p>
      </FullRule>
    </>
  )
}

const Rank: FC<{ player: PlayerId; count: number; isBest: boolean }> = ({ player, count, isBest }) => (
  <div css={[rankCss, isBest && bestCss]}>
    <span>{usePlayerName(player)}</span>
    <span>{count}</span>
  </div>
)

const conditionCss = css`
  margin: 0 0 0.4em;
`

const rankCss = css`
  display: flex;
  justify-content: space-between;
  padding: 0.1em 0;
`

const bestCss = css`
  color: ${colors.gold};
  font-weight: bold;
`

const winnerCss = css`
  margin: 0.3em 0 0;
`
