import { Card } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CoinTransformations, DrawCard, Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { FC, useEffect } from 'react'
import { getMe, getNeededView, getOpenView, hasJustChosen, isWholeArmy, TableContext, View } from '../locator/TableLayout'
import { ArmiesDialog } from '../score/ArmiesDialog'
import { useChangeView, useTable } from '../table/useTable'
import { CardsDialog } from './CardsDialog'
import { ClassPanel } from './ClassPanel'
import { DiscardDialog } from './DiscardDialog'
import { DistinctionsDialog } from './DistinctionsDialog'
import { EnrollmentPanel } from './EnrollmentPanel'
import { GiantDialog } from './GiantDialog'
import { ExpansionsDialog } from './NoveltiesDialog'
import { GodPanel } from './GodPanel'
import { HeroesDialog } from './HeroesDialog'
import { OdinDialog } from './OdinDialog'
import { hasCard } from './sources'
import { ThorPanel } from './ThorPanel'
import { TreasureDialog } from './TreasureDialog'

const coinsPerPlayer = 5

const dialogs: Partial<Record<View, FC>> = {
  [View.Heroes]: HeroesDialog,
  [View.Treasure]: TreasureDialog,
  [View.Distinctions]: DistinctionsDialog,
  [View.Discard]: DiscardDialog,
  [View.Cards]: CardsDialog,
  [View.Class]: ClassPanel,
  [View.Odin]: OdinDialog,
  [View.God]: GodPanel,
  [View.Enrollment]: EnrollmentPanel,
  [View.Thor]: ThorPanel,
  [View.Giant]: GiantDialog,
  [View.Expansions]: ExpansionsDialog,
  [View.Armies]: ArmiesDialog
}

/** Among the cards drawn, all those you keep are chosen at once: until the others are back in their deck, nothing opens again */
const isKeeping = ({ rules, player }: TableContext) => {
  const drawn: Partial<Record<RuleId, number>> = { [RuleId.Skymir]: 5, [RuleId.Frigg]: 3, [RuleId.DrawCard]: rules.remind<DrawCard | undefined>(Memory.DrawCard)?.draw }
  return rules.material(MaterialType.Card).location(LocationType.Hand).player(player).length < (drawn[rules.game.rule?.id as RuleId] ?? 0)
}

/** The window of the moment: the one the game needs, or the one someone asked for */
export const Stage: FC = () => {
  const { rules, context } = useTable()
  const changeView = useChangeView()
  const view = getOpenView(context)
  const me = getMe(context)
  const cards = rules.material(MaterialType.Card)
  const heroes = cards.location(LocationType.HeroesDeck).length
  // While a coin is exchanged, the player has one less
  const coins = rules.material(MaterialType.Coin).player(me).location((location) => location.type !== LocationType.Treasure).length
  // Járnglófi takes the exchange coin
  const transformations = rules.remind<CoinTransformations | undefined>(Memory.CoinTransformations)
  // The bonus is given, and its coin has not come yet
  const isTransforming = !!transformations && transformations.given.length > transformations.coins.length
  const isTrading = isTransforming || (coins < (hasCard(Card.Jarnglofi, context) ? coinsPerPlayer - 1 : coinsPerPlayer) && [RuleId.TransformCoin, RuleId.TradeCoin, RuleId.Grid, RuleId.Vidofnir, RuleId.Khrad, RuleId.Hrungnir].includes(rules.game.rule?.id as RuleId))
  // Once your choice is on the table, the next one can open by itself
  const progress = JSON.stringify([
    heroes,
    coins,
    [LocationType.Army, LocationType.CommandZone, LocationType.Captured, LocationType.Hand].map((type) => cards.location(type).player(me).length),
    cards.location(LocationType.Discard).length,
    rules.material(MaterialType.PowerToken).length,
    rules.remind(Memory.CoinTransformations),
    rules.game.rule?.id,
    rules.game.rule?.player
  ])
  useEffect(() => {
    if (hasJustChosen(context) && !isTrading && !isKeeping(context)) changeView(me)
    // Only when the pieces move: right after the click, they have not yet
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [progress])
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
