import { expect, it } from 'vitest'
import { Gem } from '../material/Gem'
import { MaterialType } from '../material/MaterialType'
import { Score } from '../rules/helpers/Score'
import { seedRandom, setup } from './playGame'

it('counts 3 points with the gold coins for the special gem', () => {
  seedRandom(1)
  const rules = setup({ players: 3 })
  const before = rules.players.map((player) => rules.getScore(player))
  const coins = new Score(rules.game, 1).coinsTotal
  rules.game.items[MaterialType.Gem]!.find((gem) => gem.location.player === 1)!.id = Gem.Gem6
  expect(rules.getScore(1)).toBe(before[0] + 3)
  expect(new Score(rules.game, 1).coinsTotal).toBe(coins + 3)
  expect(rules.getScore(2)).toBe(before[1])
})
