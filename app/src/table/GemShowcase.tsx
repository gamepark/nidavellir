import { css } from '@emotion/react'
import { usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { getGemShowcase, isGemShowcase, stageDepth } from '../locator/TableLayout'
import { displayFont, steelCss } from '../theme/theme'
import { fitName } from './fitName'
import { placeCss } from './placeCss'
import { useTable } from './useTable'

/** When the tutorial talks about the gems, they leave the avatars and come in the middle of the table, above the name of their owner */
export const GemShowcase: FC = () => {
  const { rules, context } = useTable()
  if (!isGemShowcase(context)) return null
  return (
    <div css={[placeCss(getGemShowcase(context).panel), steelCss, panelCss]}>
      {rules.players.map((player) => (
        <Owner key={player} player={player} />
      ))}
    </div>
  )
}

const Owner: FC<{ player: PlayerId }> = ({ player }) => {
  const name = usePlayerName(player)
  return <span style={{ fontSize: `${fitName(name, 16, 3)}em` }}>{name}</span>
}

const panelCss = css`
  display: flex;
  align-items: flex-end;
  transform: translateZ(${stageDepth}em);
  pointer-events: none;

  > span {
    flex: 1;
    padding-bottom: 0.5em;
    text-align: center;
    font-family: ${displayFont};
    font-weight: bold;
    line-height: 1;
  }
`
