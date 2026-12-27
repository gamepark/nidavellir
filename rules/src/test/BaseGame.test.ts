import { createHash } from 'crypto'
import { expect, it } from 'vitest'
import { playGame } from './playGame'

/** Games are in progress: without expansion, the same moves must always give the same game, to the last detail */
it('plays the base game exactly as before the expansions', () => {
  const games = Array.from({ length: 40 }, (_, seed) => {
    const hash = createHash('sha256')
    const rules = playGame({ players: 2 + (seed % 4) }, seed, (_rules, move) => hash.update(JSON.stringify(move)))
    expect(rules.isOver()).toBe(true)
    hash.update(JSON.stringify(rules.game))
    return [hash.digest('hex').slice(0, 16), ...rules.players.map((player) => rules.getScore(player))].join(' ')
  })
  expect(games).toMatchSnapshot()
}, 60000)
