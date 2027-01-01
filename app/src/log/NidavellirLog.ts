import { Distinction } from '@gamepark/nidavellir/material/Distinction'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { LogDescription, MoveComponentContext, MovePlayedLogDescription } from '@gamepark/react-game'
import {
  isCustomMoveType,
  isCreateItemType,
  isDeleteItemType,
  isEndGame,
  isMoveItemType,
  isStartPlayerTurn,
  isStartRule,
  isStartSimultaneousRule,
  MaterialGame,
  MaterialMove,
  MoveItem
} from '@gamepark/rules-api'
import { lineLogCss, powerLogCss, roundLogCss, subLogCss, tavernLogCss } from './logCss'
import {
  AgeEndLog,
  CampDiscardLog,
  CaptureLog,
  CommandZoneLog,
  DiscardLog,
  DistinctionLog,
  DrawLog,
  FinalCoinsLog,
  FreyaLog,
  FriggLog,
  GemLog,
  GemTradeLog,
  HuntingMasterLog,
  ImproveLog,
  KeepLog,
  LeftoverLog,
  LokiLog,
  LostCoinLog,
  LostDistinctionsLog,
  MoveCardLog,
  NoPioneerLog,
  OdinLog,
  OlrunLog,
  RecoverLog,
  RecruitLog,
  RoundLog,
  RoyalOfferingLog,
  TavernLog,
  ThorLog,
  TradeLog,
  TransformLog,
  UlineLog,
  ValkyrieLog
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
    return [{ Component: RoundLog, css: [lineLogCss, roundLogCss] }]
  }

  /** The same lines in the history and in the live log */
  getMovePlayedLogDescription(move: MaterialMove, context: Context): Entry {
    const entry = this.getEntry(move, context)
    return entry && { ...entry, css: [lineLogCss, entry.css], liveCss: true }
  }

  getEntry(move: MaterialMove, context: Context): Entry {
    if (isStartRule(move) || isStartPlayerTurn(move) || isStartSimultaneousRule(move)) return this.getRuleEntry(move.id, context)
    if (isEndGame(move)) return { Component: FinalCoinsLog, css: tavernLogCss }
    if (isCustomMoveType(CustomMoveType.TradeCoins)(move)) return this.getTradeEntry(move.data, context)
    if (isMoveItemType(MaterialType.Card)(move)) return this.getCardEntry(move, context) ?? this.getExpansionCardEntry(move, context)
    if (isMoveItemType(MaterialType.Coin)(move)) return this.getCoinEntry(move, context)
    if (isMoveItemType(MaterialType.Gem)(move)) return this.getGemEntry(move, context)
    if (isMoveItemType(MaterialType.Distinction)(move)) return { Component: DistinctionLog, player: move.location.player }
    return this.getTokenEntry(move, context)
  }

  getRuleEntry(id: RuleId, { game }: Context): Entry {
    const player: PlayerId | undefined = game.rule?.player
    switch (id) {
      case RuleId.Bids:
        return { Component: RoundLog, css: roundLogCss }
      case RuleId.UlineBid:
        return { Component: TavernLog, css: tavernLogCss }
      case RuleId.ElvalandTurn:
        // The first player of a tavern: every coin has just been revealed
        return game.rule?.id === RuleId.BidRevelation ? { Component: TavernLog, css: tavernLogCss } : undefined
      case RuleId.DrawCard:
        return { Component: DrawLog, player }
      case RuleId.Uline:
        return { Component: UlineLog, css: subLogCss, player }
      case RuleId.EndOfAge:
        // The end of the age starts again once the mercenaries and Ylud are placed, and after Brísingamens
        return game.memory[Memory.YludPlayed] || (game.rule?.id !== undefined && endOfAgeRules.includes(game.rule.id)) ? undefined : { Component: AgeEndLog, css: roundLogCss }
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
        if (from.type === LocationType.Hand && drawRules.includes(rule)) return { Component: KeepLog, player }
        if (from.type === LocationType.Discard) return { Component: RecoverLog, player }
        if ([LocationType.Tavern, LocationType.HeroesDeck, LocationType.Camp].includes(from.type)) return { Component: RecruitLog, player }
        if (from.type === LocationType.DistinctionsDeck) return { Component: RecruitLog, css: subLogCss, player: location.player }
        if (rule === RuleId.EndOfAge) return { Component: CommandZoneLog, player: location.player }
        return { Component: MoveCardLog, player }
      case LocationType.Discard:
        if (from.type === LocationType.Army) return { Component: DiscardLog, player: from.player }
        if (from.type === LocationType.Discard) return { Component: RecoverLog, player }
        if (rule === RuleId.CampDiscard) return { Component: CampDiscardLog, player }
        if (from.type === LocationType.Age2Deck) return { Component: NoPioneerLog }
        if (rule === RuleId.ElvalandTurn || drawRules.includes(rule)) return { Component: RoyalOfferingLog, player }
        return { Component: LeftoverLog }
      default:
        return undefined
    }
  }

  getCoinEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    const from = game.items[MaterialType.Coin]![itemIndex].location
    if (location.player === undefined) {
      if (improveRules.includes(game.rule?.id)) return { Component: ImproveLog, player: from.player }
      // The exchange coin only leaves a player without a better one because of Járnglófi
      const isLost = location.type === LocationType.Discard && from.player !== undefined && !coinRules.includes(game.rule?.id)
      return isLost ? { Component: LostCoinLog, css: subLogCss } : undefined
    }
    if (from.type === LocationType.DistinctionsDeck) return { Component: HuntingMasterLog, css: subLogCss }
    const isTransform = game.rule?.id === RuleId.TransformCoin || game.rule?.id === RuleId.Grid
    return isTransform && from.type === LocationType.Treasure ? { Component: TransformLog, player: location.player } : undefined
  }

  /** What only happens with Thingvellir or Idavoll */
  getExpansionCardEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    const { type } = game.items[MaterialType.Card]![itemIndex].location
    const player: PlayerId | undefined = game.rule?.player
    if (location.type === LocationType.Captured) return { Component: CaptureLog, player }
    if (location.type === LocationType.HeroesDeck) return { Component: OdinLog, css: powerLogCss, player }
    if (type === LocationType.Tavern && ageDecks.includes(location.type!)) return { Component: FriggLog, css: powerLogCss, player }
    return undefined
  }

  /** The powers of the Ases, and the strength of the Valkyries */
  getTokenEntry(move: MaterialMove, { game }: Context): Entry {
    const player: PlayerId | undefined = game.rule?.player
    if (isMoveItemType(MaterialType.PowerToken)(move)) return { Component: LokiLog, css: powerLogCss, player }
    if (isMoveItemType(MaterialType.ForceToken)(move)) return { Component: ValkyrieLog, css: subLogCss }
    if (isCreateItemType(MaterialType.ClassToken)(move)) return { Component: OlrunLog, player }
    if (isDeleteItemType(MaterialType.PowerToken)(move)) return thorRules.includes(game.rule?.id) ? { Component: ThorLog, css: powerLogCss, player: move.itemIndex === undefined ? undefined : game.items[MaterialType.PowerToken]![move.itemIndex].location.player } : undefined
    if (isDeleteItemType(MaterialType.Card)(move)) return game.rule?.id === RuleId.CampDiscard ? { Component: CampDiscardLog, player } : undefined
    if (isCustomMoveType(CustomMoveType.SwapCards)(move)) return { Component: FreyaLog, css: powerLogCss, player }
    return undefined
  }

  getGemEntry({ itemIndex, location }: MoveItem, { game }: Context): Entry {
    if (game.rule?.id !== RuleId.GemTrade) return { Component: GemLog, css: subLogCss }
    // In a tie between three players, the one in the middle keeps their gem
    const from = game.items[MaterialType.Gem]![itemIndex].location
    if (from.player === location.player) return undefined
    // The first of the two gems tells the whole trade: when the second one moves, the player it goes to has already given theirs
    return getGemOf(location.player, game) === undefined ? undefined : { Component: GemTradeLog, css: subLogCss }
  }
}

/** They interrupt the end of the age */
const endOfAgeRules: RuleId[] = [RuleId.Enrollment, RuleId.Ylud, RuleId.Brisingamens]
const ageDecks: LocationType[] = [LocationType.Age1Deck, LocationType.Age2Deck]
/** A card is kept among those that were drawn */
const drawRules: (RuleId | undefined)[] = [RuleId.DrawCard, RuleId.Frigg, RuleId.Skymir]
const improveRules: (RuleId | undefined)[] = [RuleId.Vidofnir, RuleId.Khrad, RuleId.Hrungnir]
/** Here, a coin that leaves is told with the one that replaces it */
const coinRules: (RuleId | undefined)[] = [RuleId.TransformCoin, RuleId.Grid, RuleId.TradeCoin, RuleId.HuntingMaster]
const thorRules: (RuleId | undefined)[] = [RuleId.Bonfur, RuleId.Dagda, RuleId.HofudDiscard, RuleId.Brisingamens]

/** The gem on the board of a player */
export const getGemOf = (player: PlayerId | undefined, game: MaterialGame): number | undefined =>
  new NidavellirRules(game).material(MaterialType.Gem).location(LocationType.PlayerBoard).player(player).getItem<number>()?.id

/** Between two distinctions, the ones that nobody won are skipped without a move */
export const getLostDistinctions = (nextRule: RuleId, game: MaterialGame): Distinction[] => {
  const rules: (RuleId | undefined)[] = Object.values(distinctionRules)
  const next = nextRule === RuleId.EnterDwarves ? rules.length : rules.indexOf(nextRule)
  const current = game.rule?.id === RuleId.EndOfAge ? -1 : rules.indexOf(game.rule?.id)
  if (next === -1 || (current === -1 && game.rule?.id !== RuleId.EndOfAge)) return []
  return Object.keys(distinctionRules).map(Number).slice(current + 1, next)
}

