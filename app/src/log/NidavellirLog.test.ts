// @vitest-environment node
import { NidavellirOptions } from '@gamepark/nidavellir/NidavellirOptions'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { NidavellirSetup } from '@gamepark/nidavellir/NidavellirSetup'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { isMoveItem, isMoveItemType, isRoll, isShuffle, MaterialGame, MaterialMove } from '@gamepark/rules-api'
import { expect, it, vi } from 'vitest'
import { NidavellirLog } from './NidavellirLog'

// Only the choice of the entries is tested: the framework and the pictures read the browser when they are imported
vi.mock('@gamepark/react-game', () => ({ BottomBarNavigation: () => null, usePlayerName: () => '' }))
vi.mock('../table/heroName', () => ({ getHeroName: (name: string) => name }))
vi.mock('./LogPicture', () => ({ LogPicture: () => null }))
vi.mock('../score/armyClasses', () => ({ armyClasses: {} }))

const log = new NidavellirLog()

/** Plays a random game, and gives the moves that changed something for a player without a line in the history */
const play = (players: number, expansions: NidavellirOptions = {} as NidavellirOptions) => {
  const rules = new NidavellirRules(new NidavellirSetup().setup({ ...expansions, players } as never) as MaterialGame)
  const silent = new Set<string>()
  const told: Record<string, number> = {}
  const run = (move: MaterialMove, action: MaterialMove, playerId?: number) => {
    const played = isShuffle(move) || isRoll(move) ? (rules.randomize(move as never) as MaterialMove) : move
    const game: MaterialGame = structuredClone(rules.game)
    const entry = log.getMovePlayedLogDescription(played, { game, action: { playerId, move: action, consequences: [] } as never })
    const from = isMoveItem(played) ? game.items[played.itemType]![played.itemIndex].location : undefined
    if (entry) {
      const name = (entry.Component as { name: string }).name
      told[name] = (told[name] ?? 0) + 1
    } else if (isMoveItem(played)) silent.add(`${MaterialType[played.itemType]} ${LocationType[from!.type]}>${LocationType[played.location.type ?? from!.type]}`)
    for (const consequence of rules.play(played as never) as MaterialMove[]) run(consequence, action, playerId)
  }
  for (let i = 0; i < 5000 && !rules.isOver(); i++) {
    const automatic = rules.getAutomaticMoves() as MaterialMove[]
    if (automatic.length) {
      for (const move of automatic) run(move, move)
      continue
    }
    const player = rules.game.players.find((p) => rules.isTurnToPlay(p))!
    let moves = rules.getLegalMoves(player) as MaterialMove[]
    // While bidding, never take a coin back
    const bids = moves.filter((move) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === LocationType.PlayerBoard && rules.game.items[MaterialType.Coin]![move.itemIndex].location.type === LocationType.Hand)
    const free = bids.filter((move) => isMoveItem(move) && !rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).player(player).locationId(move.location.id).length)
    if (free.length) moves = free
    const move = moves[Math.floor(Math.random() * moves.length)]
    run(move, move, player)
  }
  expect(rules.isOver()).toBe(true)
  // Once for each age, whatever interrupts its end
  expect(told.AgeEndLog).toBe(2)
  return { silent, told, rounds: rules.remind(Memory.Round) }
}

const silentMoves = [
  'Card Age1Deck>Tavern',
  'Card Age2Deck>Hand',
  'Card Age2Deck>Tavern',
  'Card Army>Hand',
  'Card Hand>Age2Deck',
  'Coin Hand>Discard',
  'Coin Hand>Hand',
  'Coin Hand>PlayerBoard',
  'Coin Hand>Treasure',
  'Coin PlayerBoard>Discard',
  'Coin PlayerBoard>Hand',
  'Coin PlayerBoard>PlayerBoard',
  'Coin PlayerBoard>Treasure',
  'Coin Treasure>Hand',
  'Coin Treasure>PlayerBoard',
  'Gem PlayerBoard>PlayerBoard'
]

it('tells everything that changes the game of a player', () => {
  const silent = new Set<string>()
  const told: Record<string, number> = {}
  for (let i = 0; i < 40; i++) {
    const players = 2 + (i % 4)
    const game = play(players)
    game.silent.forEach((key) => silent.add(key))
    Object.entries(game.told).forEach(([key, count]) => (told[key] = (told[key] ?? 0) + count))
    // The first round is told by the setup
    expect(game.told.RoundLog).toBe(game.rounds - 1)
    expect(game.told.FinalCoinsLog).toBe(1)
  }
  expect(Object.keys(told)).toHaveLength(21)
  // Dealing, bidding in secret, and what the entry of another move already tells
  expect([...silent].sort()).toEqual(silentMoves)
}, 50000)

/** The camp and the taverns that are filled, the two cards that Freya swaps, the cards that go back to their deck, and the tokens that come and go with a card */
const silentExpansionMoves = [
  'Card CampDeck>Camp',
  'Card Tavern>Tavern',
  'Card Hand>Age1Deck',
  'Card Hand>MythologyDeck',
  'Card MythologyDeck>Hand',
  'Card MythologyDeck>Tavern',
  'Card Age1Deck>Hand'
]

it('tells each trade of gems once, and not the gem that stays', () => {
  const rules = new NidavellirRules(new NidavellirSetup().setup({ players: 5 } as never) as MaterialGame)
  rules.game.rule = { id: RuleId.GemTrade }
  const gems = rules.material(MaterialType.Gem).location(LocationType.PlayerBoard)
  const owners = [1, 2, 3, 4, 5].map((gem) => gems.id(gem).getItem()!.location.player!)
  const names = [1, 2, 3, 4, 5].map((gem, index) => {
    const move = gems.id(gem).moveItem((item) => ({ ...item.location, player: owners[4 - index] }))
    const entry = log.getMovePlayedLogDescription(move, { game: structuredClone(rules.game), action: { move, consequences: [] } as never })
    rules.game.items[MaterialType.Gem]![move.itemIndex].location.player = move.location.player
    return entry && (entry.Component as { name: string }).name
  })
  expect(names).toEqual(['GemTradeLog', 'GemTradeLog', undefined, undefined, undefined])
})

it('tells what the expansions change', () => {
  const silent = new Set<string>()
  const told = new Set<string>()
  for (let i = 0; i < 60; i++) {
    const game = play(2 + (i % 4), { thingvellir: true, idavoll: true } as NidavellirOptions)
    game.silent.forEach((key) => silent.add(key))
    Object.keys(game.told).forEach((key) => told.add(key))
  }
  const expansionLogs = ['CampDiscardLog', 'CaptureLog', 'FreyaLog', 'FriggLog', 'ImproveLog', 'LokiLog', 'LostCoinLog', 'OdinLog', 'OlrunLog', 'RecoverLog', 'ThorLog', 'ValkyrieLog']
  expect(expansionLogs.filter((name) => !told.has(name))).toEqual([])
  expect([...silent].filter((key) => !silentMoves.includes(key) && !silentExpansionMoves.includes(key))).toEqual([])
}, 50000)
