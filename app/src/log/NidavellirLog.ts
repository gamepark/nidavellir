import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { LogDescription, MoveComponentContext, MovePlayedLogDescription } from '@gamepark/react-game'
import {
  isCustomMoveType,
  isEndGame,
  isMoveItemType,
  isStartPlayerTurn,
  isStartRule,
  isStartSimultaneousRule,
  MaterialGame,
  MaterialMove,
  MoveItem
} from '@gamepark/rules-api'
import { titleLogCss } from './logCss'
import {
  AgeEndLog,
  CommandZoneLog,
  DiscardLog,
  DistinctionLog,
  DrawLog,
  FinalCoinsLog,
  GemLog,
  HuntingMasterLog,
  KeepLog,
  LeftoverLog,
  LostDistinctionsLog,
  MoveCardLog,
  NoPioneerLog,
  RecruitLog,
  RoundLog,
  RoyalOfferingLog,
  TavernLog,
  TradeLog,
  TransformLog,
  UlineLog
} from './LogEntries'

type Context = MoveComponentContext<MaterialMove, PlayerId, MaterialGame>
// Each component knows the kind of move it is chosen for
type Entry = MovePlayedLogDescription<any, PlayerId> | undefined

/** The rule that gives each distinction, in the order they are given */
export const distinctionRules: Record<Distinction, RuleId> = {
  [Distinction.KingsHand]: RuleId.KingsHand,
  [Distinction.HuntingMaster]: RuleId.HuntingMaster,
  [Distinction.CrownJeweler]: RuleId.CrownJeweler,
  [Distinction.KingsGreatArmorer]: RuleId.KingsGreatArmorer,
  [Distinction.PioneerOfTheKingdom]: RuleId.PioneerOfTheKingdom
}

/**
 * Everything that happens in the game, for whoever comes back hours later: nothing is told only on the table.
 * Each entry is read from the move and from the game before it, never from a memory written for the log.
 * The coins bid are only told once they are revealed.
 */
export class NidavellirLog implements LogDescription<MaterialMove, PlayerId, MaterialGame> {
  getSetupLogDescriptions() {
    return [{ Component: RoundLog, css: titleLogCss }]
  }

  getMovePlayedLogDescription(move: MaterialMove, context: Context): Entry {
    if (isStartRule(move) || isStartPlayerTurn(move) || isStartSimultaneousRule(move)) return this.getRuleEntry(move.id, context)
    if (isEndGame(move)) return { Component: FinalCoinsLog, css: titleLogCss }
    if (isCustomMoveType(CustomMoveType.TradeCoins)(move)) return this.getTradeEntry(move.data, context)
    if (isMoveItemType(MaterialType.Card)(move)) return this.getCardEntry(move, context)
    if (isMoveItemType(MaterialType.Coin)(move)) return this.getCoinEntry(move, context)
    if (isMoveItemType(MaterialType.Gem)(move)) return this.getGemEntry(move, context)
    if (isMoveItemType(MaterialType.Distinction)(move)) return { Component: DistinctionLog, player: move.location.player }
    return undefined
  }

  getRuleEntry(id: RuleId, { game }: Context): Entry {
    const player: PlayerId | undefined = game.rule?.player
    switch (id) {
      case RuleId.Bids:
        return { Component: RoundLog, css: titleLogCss }
      case RuleId.UlineBid:
        return { Component: TavernLog, css: titleLogCss }
      case RuleId.ElvalandTurn:
        // The first player of a tavern: every coin has just been revealed
        return game.rule?.id === RuleId.BidRevelation ? { Component: TavernLog, css: titleLogCss } : undefined
      case RuleId.DrawCard:
        return { Component: DrawLog, player }
      case RuleId.Uline:
        return { Component: UlineLog, depth: 1 }
      case RuleId.EndOfAge:
        // The end of the age starts again once Ylud is placed
        return game.memory[Memory.YludPlayed] ? undefined : { Component: AgeEndLog, css: titleLogCss }
      default:
        return getLostDistinctions(id, game).length ? { Component: LostDistinctionsLog } : undefined
    }
  }

  getTradeEntry(indexes: number[], { game }: Context): Entry {
    // The first time, the move only reveals the coins
    const isRevealed = indexes.every((index) => game.items[MaterialType.Coin]![index].location.rotation)
    return isRevealed ? { Component: TradeLog, player: game.rule?.player } : undefined
  }

  getCardEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    const from = game.items[MaterialType.Card]![itemIndex].location
    const rule = game.rule?.id
    const player: PlayerId | undefined = game.rule?.player
    switch (location.type) {
      case LocationType.Army:
      case LocationType.CommandZone:
        if (from.type === LocationType.Hand && rule === RuleId.DrawCard) return { Component: KeepLog, player }
        if (from.type === LocationType.Tavern || from.type === LocationType.HeroesDeck) return { Component: RecruitLog, player }
        if (from.type === LocationType.DistinctionsDeck) return { Component: RecruitLog, depth: 1 }
        if (rule === RuleId.EndOfAge) return { Component: CommandZoneLog }
        return { Component: MoveCardLog, player }
      case LocationType.Discard:
        if (from.type === LocationType.Army) return { Component: DiscardLog, player }
        if (from.type === LocationType.Age2Deck) return { Component: NoPioneerLog }
        if (rule === RuleId.ElvalandTurn || rule === RuleId.DrawCard) return { Component: RoyalOfferingLog, player }
        return { Component: LeftoverLog }
      default:
        return undefined
    }
  }

  getCoinEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    const from = game.items[MaterialType.Coin]![itemIndex].location
    if (location.player === undefined) return undefined
    if (from.type === LocationType.DistinctionsDeck) return { Component: HuntingMasterLog, depth: 1 }
    const isTransform = game.rule?.id === RuleId.TransformCoin || game.rule?.id === RuleId.Grid
    return isTransform && from.type === LocationType.Treasure ? { Component: TransformLog, player: location.player } : undefined
  }

  getGemEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    // In a tie between three players, the one in the middle keeps their gem
    const from = game.items[MaterialType.Gem]![itemIndex].location
    return from.player === location.player ? undefined : { Component: GemLog, depth: 1 }
  }
}

/** Between two distinctions, the ones that nobody won are skipped without a move */
export const getLostDistinctions = (nextRule: RuleId, game: MaterialGame): Distinction[] => {
  const rules: (RuleId | undefined)[] = Object.values(distinctionRules)
  const next = nextRule === RuleId.EnterDwarves ? rules.length : rules.indexOf(nextRule)
  const current = game.rule?.id === RuleId.EndOfAge ? -1 : rules.indexOf(game.rule?.id)
  if (next === -1 || (current === -1 && game.rule?.id !== RuleId.EndOfAge)) return []
  return Object.keys(distinctionRules).map(Number).slice(current + 1, next)
}

