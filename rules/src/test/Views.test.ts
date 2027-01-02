import { applyAutomaticMoves, playActionWithViews } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { Memory } from '../rules/Memory'
import { NidavellirRules } from '../NidavellirRules'
import { PlayerId } from '../player/Player'
import { getUsefulMoves, Move, seedRandom, setup } from './playGame'

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))
const variants = [{}, { thingvellir: true }, { idavoll: true }, { thingvellir: true, idavoll: true }]

/** Online, each screen plays the same moves without what is hidden from its player: it must never fail, nor end up with another game */
const playOnline = (seed: number, options: object) => {
  seedRandom(seed)
  const rules = setup({ players: 2 + (seed % 4), ...options } as never)
  applyAutomaticMoves(rules as never)
  const getView = (player?: PlayerId) => clone(player === undefined ? rules.getView() : rules.getView(player))
  const screens = [...rules.game.players, undefined].map((player) => ({ player, rules: new NidavellirRules(getView(player) as never, { player }) }))
  let predicted = 0
  for (let k = 0; k < 3000 && !rules.isOver(); k++) {
    const player = rules.game.players.find((p) => rules.isTurnToPlay(p) && rules.getLegalMoves(p).length > 0)!
    const moves = getUsefulMoves(rules, player)
    const move = moves[Math.floor(Math.random() * moves.length)]
    const context = `seed ${seed}, move ${k}, rule ${rules.game.rule?.id}`
    const { views } = playActionWithViews(rules as never, move as never, player, rules.game.players)
    for (const screen of screens) {
      const { action } = views.find(({ recipient }) => recipient === screen.player)! as { action: { move: Move; consequences: Move[] } }
      if (screen.player === player) predicted += predict(screen.rules, player, action, context)
      for (const played of [action.move, ...action.consequences]) screen.rules.play(clone(played) as never, { player })
      const truth = getView(screen.player)
      for (const [key, value] of Object.entries(truth.memory)) expect(clone(screen.rules.game.memory)[key as never], `${context}, memory ${Memory[Number(key)]} for ${screen.player}`).toEqual(value)
      expect(screen.rules.game.rule?.id, context).toBe(truth.rule?.id)
      for (const [type, items] of Object.entries(truth.items)) {
        expect(clone(screen.rules.game.items[type as never] as object[]).map((item) => (item as { location: object }).location), `${context}, items ${type}`).toEqual(items!.map(({ location }) => location))
      }
    }
  }
  expect(rules.isOver()).toBe(true)
  return predicted
}

/** The player who plays does not wait for the server: their screen finds the consequences by itself, until something hidden is revealed */
const predict = ({ game }: NidavellirRules, player: PlayerId, action: { move: Move; consequences: Move[] }, context: string) => {
  const rules = new NidavellirRules(clone(game), { player })
  if (rules.isUnpredictableMove(action.move, player)) return 0
  let queue = rules.play(clone(action.move) as never, { player }) as Move[]
  let count = 0
  for (;;) {
    const move = queue.shift() ?? (rules.getAutomaticMoves()[0] as Move | undefined)
    if (!move || rules.isUnpredictableMove(move, player)) return count
    expect(clone(move), context).toEqual(action.consequences[count])
    count++
    queue = [...(rules.play(clone(move) as never, { player }) as Move[]), ...queue]
  }
}

describe('Views', () => {
  for (const variant of variants) {
    it(`keeps every screen up to date with ${Object.keys(variant).join(' and ') || 'the base game'}`, () => {
      const predicted = [1, 2, 3].reduce((sum, seed) => sum + playOnline(seed, variant), 0)
      expect(predicted).toBeGreaterThan(50)
    }, 60000)
  }
})
