import { isMoveItemType, MaterialItem } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { NidavellirBot } from '../bot/NidavellirBot'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerId } from '../player/Player'
import { RuleId } from '../rules/RuleId'
import { Move, playGame, run, seedRandom, setup, TestRules } from './playGame'

const variants = [{}, { thingvellir: true }, { idavoll: true }, { thingvellir: true, idavoll: true }]

/** Only bots around the table: each move is legal, no coin comes back from the board, and thinking never changes the game */
const playBots = (seed: number, options: object) => {
  seedRandom(seed)
  const rules = setup({ players: 2 + (seed % 4), ...options } as never)
  for (let i = 0; i < 2000 && !rules.isOver(); i++) {
    const automatic = rules.getAutomaticMoves() as Move[]
    if (automatic.length) {
      automatic.forEach((move) => run(rules, move))
      continue
    }
    const player = rules.game.players.find((p) => rules.isTurnToPlay(p) && rules.getLegalMoves(p).length > 0)!
    const before = JSON.stringify(rules.game)
    const [move, ...others] = new NidavellirBot(player).run(rules.game as never)
    expect(others).toHaveLength(0)
    expect(JSON.stringify(rules.game)).toBe(before)
    expect(rules.isLegalMove(player, move), `seed ${seed}, rule ${rules.game.rule?.id}`).toBe(true)
    if (rules.game.rule?.id === RuleId.Bids && isMoveItemType(MaterialType.Coin)(move)) {
      expect(move.location.type).toBe(LocationType.PlayerBoard)
      expect(rules.material(MaterialType.Coin).getItem(move.itemIndex).location.type).toBe(LocationType.Hand)
      expect(rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).player(player).locationId(move.location.id)).toHaveLength(0)
    }
    run(rules, move as Move)
  }
  expect(rules.isOver()).toBe(true)
}

const decks = [LocationType.Age1Deck, LocationType.Age2Deck, LocationType.CampDeck, LocationType.MythologyDeck]

/** The same game for this player, but everything they cannot see is different: the cards of the decks, and the coins of the others */
const changeHidden = (game: TestRules['game'], player: PlayerId) => {
  const other = structuredClone(game)
  const swap = (items: MaterialItem[]) => {
    const ids = items.map(({ id }) => id)
    items.forEach((item, index) => (item.id = ids[(index + 1) % ids.length]))
  }
  for (const deck of decks) swap((other.items[MaterialType.Card] ?? []).filter(({ location }) => location.type === deck))
  for (const opponent of other.players.filter((p) => p !== player)) {
    swap((other.items[MaterialType.Coin] ?? []).filter(({ location }) => location.player === opponent && !location.rotation && (location.type === LocationType.Hand || location.type === LocationType.PlayerBoard)))
  }
  return other
}

/** Whatever is hidden, the bot plays the same: it cannot have looked at it */
const playBlind = (seed: number, options: object) => {
  let changed = 0
  let choices = 0
  playGame({ players: 3, ...options } as never, seed, undefined, (moves, rules) => {
    const player = rules.game.players.find((p) => rules.isTurnToPlay(p) && rules.getLegalMoves(p).length > 0)!
    const random = Math.random
    if (moves.length > 1 && choices++ % 4 === 0) {
      const other = changeHidden(rules.game, player)
      if (JSON.stringify(other) !== JSON.stringify(rules.game)) changed++
      const [move, blindMove] = [rules.game, other].map((game) => {
        seedRandom(seed + choices)
        return new NidavellirBot(player).run(game as never)
      })
      expect(blindMove, `seed ${seed}, rule ${rules.game.rule?.id}`).toEqual(move)
    }
    Math.random = random
    return moves[Math.floor(Math.random() * moves.length)]
  })
  expect(changed).toBeGreaterThan(10)
}

describe('NidavellirBot', () => {
  it.each(variants.map((options, seed) => ({ options, seed })))('plays a whole game with $options, seed $seed', ({ options, seed }) => playBots(seed, options), 60000)

  it.each(variants.map((options, seed) => ({ options, seed })))('never looks at what is hidden with $options, seed $seed', ({ options, seed }) => playBlind(seed, options), 60000)
})
