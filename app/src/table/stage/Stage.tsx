import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { FC, useEffect } from 'react'
import { getMe, getNeededView, getOpenView, hasJustChosen, isTableCovered, isWholeArmy, View } from '../../locator/TableLayout'
import { getWholeScreen, placeCss } from '../placeCss'
import { useChangeView, useTable } from '../useTable'
import { DistinctionStage } from './DistinctionStage'
import { HeroStage } from './HeroStage'
import { depthCss, useCloseStage } from './Slab'
import { TreasureStage } from './TreasureStage'

const coinsPerPlayer = 5

/** The heroes, the treasure or the distinctions, in front of the table that steps back in the dark */
export const Stage: FC = () => {
  const { rules, context } = useTable()
  const changeView = useChangeView()
  const close = useCloseStage()
  const view = getOpenView(context)
  // Once your choice is on the table, the next one can open by itself
  const heroes = rules.material(MaterialType.Card).location(LocationType.HeroesDeck).length
  // While a coin is exchanged, the player has one less
  const coins = rules.material(MaterialType.Coin).player(getMe(context)).length
  useEffect(() => {
    if (hasJustChosen(context) && coins >= coinsPerPlayer) changeView(getMe(context))
    // Only when the pieces move: right after the click, they have not yet
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [heroes, coins, rules.game.rule?.id, rules.game.rule?.player])
  // A new decision is yours: whatever you were looking at, or had closed, gives way to it. The tutorial chooses its own views
  const needed = getNeededView(context)
  const isMyCard = rules.game.rule?.id === RuleId.ElvalandTurn && rules.getActivePlayer() === context.player && isWholeArmy(context)
  useEffect(() => {
    if (rules.game.tutorial || hasJustChosen(context)) return
    if (isMyCard || (needed !== undefined && view !== needed)) changeView(getMe(context))
    // Only when the decision comes: afterwards, you may close it to look at the table
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [needed, heroes, rules.game.rule?.id, rules.game.rule?.player])
  if (view === undefined) return null
  return (
    <>
      {isTableCovered(context) && <div css={[placeCss(getWholeScreen()), depthCss, veilCss]} onClick={close} />}
      {view === View.Heroes && <HeroStage />}
      {view === View.Treasure && <TreasureStage />}
      {view === View.Distinctions && <DistinctionStage />}
    </>
  )
}

const veilCss = css`
  background: #0b0d0fb0;
`
