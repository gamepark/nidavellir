import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { isActionToAnimate, useGameSelector } from '@gamepark/react-client'
import { FC, useEffect } from 'react'
import { getMe, getNeededView, getOpenView, hasJustChosen, isWholeArmy, View } from '../locator/TableLayout'
import { ArmiesDialog } from '../score/ArmiesDialog'
import { useChangeView, useTable } from '../table/useTable'
import { CardsPanel } from './CardsPanel'
import { ClassPanel } from './ClassPanel'
import { DiscardDialog } from './DiscardDialog'
import { DistinctionsDialog } from './DistinctionsDialog'
import { EnrollmentPanel } from './EnrollmentPanel'
import { GiantDialog } from './GiantDialog'
import { ExpansionsDialog } from './NoveltiesDialog'
import { GodPanel } from './GodPanel'
import { HeroesDialog } from './HeroesDialog'
import { OdinDialog } from './OdinDialog'
import { ThorPanel } from './ThorPanel'
import { TreasureDialog } from './TreasureDialog'

const dialogs: Partial<Record<View, FC>> = {
  [View.Heroes]: HeroesDialog,
  [View.Treasure]: TreasureDialog,
  [View.Distinctions]: DistinctionsDialog,
  [View.Discard]: DiscardDialog,
  [View.Cards]: CardsPanel,
  [View.Class]: ClassPanel,
  [View.Odin]: OdinDialog,
  [View.God]: GodPanel,
  [View.Enrollment]: EnrollmentPanel,
  [View.Thor]: ThorPanel,
  [View.Giant]: GiantDialog,
  [View.Expansions]: ExpansionsDialog,
  [View.Armies]: ArmiesDialog
}

/** Your last choice is not over yet: its pieces move, the game makes a pause before the next rule, or the server has not answered */
const useIsPlaying = (player?: PlayerId) =>
  useGameSelector((state) => state.actions?.some((action) => action.playerId === player && (action.pending || action.animation !== undefined || isActionToAnimate(action)))) ?? false

/** The window of the moment: the one the game needs, or the one someone asked for */
export const Stage: FC = () => {
  const { rules, context } = useTable()
  const changeView = useChangeView()
  const view = getOpenView(context)
  const me = getMe(context)
  const cards = rules.material(MaterialType.Card)
  const heroes = cards.location(LocationType.HeroesDeck).length
  const isPlaying = useIsPlaying(context.player)
  // Once your choice is completely played, the next one can open by itself
  useEffect(() => {
    if (!isPlaying && hasJustChosen(context)) changeView(me)
    // Only when it ends: right after the click, it has not started yet
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying])
  // A new decision is yours: whatever you were looking at, or had closed, gives way to it. The tutorial chooses its own views
  const needed = getNeededView(context)
  const isMyCard = rules.game.rule?.id === RuleId.ElvalandTurn && rules.getActivePlayer() === context.player && isWholeArmy(context)
  useEffect(() => {
    if (rules.game.tutorial || hasJustChosen(context)) return
    if (isMyCard || (needed !== undefined && view !== needed)) changeView(me)
    // Only when the decision comes: afterwards, you may close it to look at the table
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [needed, heroes, rules.game.rule?.id, rules.game.rule?.player])
  const Dialog = view && dialogs[view]
  if (!Dialog) return null
  // Each decision starts with a new dialog, but what you are reading stays while the others play, and the distinctions while they are given one after the other
  return <Dialog key={[View.Expansions, View.Armies, View.Distinctions].includes(view) ? view : `${view} ${rules.game.rule?.id} ${rules.game.rule?.player}`} />
}
