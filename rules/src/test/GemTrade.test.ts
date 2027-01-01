import { isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { Coin } from '../material/Coin'
import { Gem } from '../material/Gem'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { PlayerBoardSpace } from '../material/PlayerBoardSpace'
import { GemTradeRules } from '../rules/GemTradeRules'
import { Memory } from '../rules/Memory'
import { seedRandom, setup } from './playGame'

/** The gems of the players after the tavern, in the order of the table */
const trade = (gems: Gem[], bids: Coin[]) => {
  seedRandom(1)
  const { game } = setup({ players: gems.length })
  const gemItems = game.players.map((player) => game.items[MaterialType.Gem]!.find((gem) => gem.location.player === player)!)
  gemItems.forEach((item, index) => (item.id = gems[index]))
  game.items[MaterialType.Coin] = game.players.map((player, index) => ({
    id: bids[index],
    location: { type: LocationType.PlayerBoard, id: PlayerBoardSpace.LaughingGoblin, player }
  }))
  game.memory[Memory.Tavern] = PlayerBoardSpace.LaughingGoblin
  const moves: MaterialMove[] = new GemTradeRules(game).onRuleStart()
  const owners = gemItems.map((item) => item.location.player)
  for (const move of moves) {
    if (isMoveItemType(MaterialType.Gem)(move)) owners[gemItems.indexOf(game.items[MaterialType.Gem]![move.itemIndex])] = move.location.player
  }
  return game.players.map((player) => gems[owners.indexOf(player)])
}

const zero = Coin.Coin0
const permutations = (gems: Gem[]): Gem[][] =>
  gems.length < 2 ? [gems] : gems.flatMap((gem) => permutations(gems.filter((g) => g !== gem)).map((rest) => [gem, ...rest]))

describe('the players of a tie trade their gems: the highest with the lowest, and so on', () => {
  it('trades 5 with 1 and 4 with 2 when the 5 players bid the same, whatever their places', () => {
    for (const gems of permutations([1, 2, 3, 4, 5])) {
      expect(
        trade(
          gems,
          gems.map(() => zero)
        )
      ).toEqual(gems.map((gem) => 6 - gem))
    }
  })

  it('leaves the gem of the middle when 3 players bid the same', () => {
    expect(trade([5, 2, 4], [zero, zero, zero])).toEqual([2, 5, 4])
  })

  it('trades inside each tie', () => {
    expect(trade([1, 5, 2, 4, 3], [zero, Coin.Coin2, zero, Coin.Coin2, zero])).toEqual([3, 4, 2, 5, 1])
  })

  it('never trades the special gem', () => {
    expect(trade([Gem.Gem6, 1, 4, 2], [zero, zero, zero, zero])).toEqual([Gem.Gem6, 4, 1, 2])
  })
})
