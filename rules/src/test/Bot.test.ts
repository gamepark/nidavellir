import { isMoveItemType } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { NidavellirBot } from '../bot/NidavellirBot'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { RuleId } from '../rules/RuleId'
import { Move, run, seedRandom, setup } from './playGame'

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

describe('NidavellirBot', () => {
  it.each(variants.map((options, seed) => ({ options, seed })))('plays a whole game with $options, seed $seed', ({ options, seed }) => playBots(seed, options), 60000)
})
