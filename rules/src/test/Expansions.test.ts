import { isMoveItemType } from '@gamepark/rules-api'
import { describe, expect, it } from 'vitest'
import { CardId, isAse, isCampCard, isHero, isMythology } from '../cards/Cards'
import { Coins } from '../coins/Coins'
import { Coin } from '../material/Coin'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { Memory } from '../rules/Memory'
import { CoinGains } from '../rules/helpers/CoinGains'
import { Score } from '../rules/helpers/Score'
import { RuleId } from '../rules/RuleId'
import { playGame, TestRules } from './playGame'

const variants = [{ thingvellir: true }, { idavoll: true }, { thingvellir: true, idavoll: true }]

const onlyWith = [
  { option: 'thingvellir', first: RuleId.CampDiscard, last: RuleId.Brisingamens },
  { option: 'idavoll', first: RuleId.Loki, last: RuleId.Olrun }
]

/** What must be true after every single move */
const check = (rules: TestRules) => {
  const cards = rules.material(MaterialType.Card)
  const spaces = rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).getItems().map(({ location }) => `${location.player}-${location.id}`)
  if (rules.game.rule?.id !== RuleId.Bids && new Set(spaces).size !== spaces.length) throw new Error(`Two coins at the same place: ${spaces}`)
  for (const { location } of cards.location(LocationType.Army).getItems()) {
    if (location.player === undefined || location.id === undefined) throw new Error('A card of an army has no owner or no class')
  }
}

describe('Expansions', () => {
  for (const variant of variants) {
    const name = Object.keys(variant).join(' and ')
    it.concurrent(`plays whole games with ${name}`, () => {
      const seen = new Set<RuleId>()
      for (let seed = 0; seed < 40; seed++) {
        const players = 2 + (seed % 4)
        const strengths = new Map<number, number>()
        const rules = playGame({ players, ...variant }, seed, (rules, move) => {
          if (rules.game.rule) seen.add(rules.game.rule.id)
          check(rules)
          // The token of a Valkyrie only goes down
          if (isMoveItemType(MaterialType.ForceToken)(move)) {
            expect(move.location.x, `seed ${seed}`).toBeGreaterThan(strengths.get(move.itemIndex) ?? 0)
            strengths.set(move.itemIndex, move.location.x!)
          }
        })
        const context = `seed ${seed}, ${players} players`
        expect(rules.isOver(), context).toBe(true)
        const rounds = (players <= 3 ? 8 : 6) + ('idavoll' in variant ? 1 : 0)
        expect(rules.remind(Memory.Round), context).toBe(rounds)
        expect(rules.remind(Memory.Pending), context).toBeUndefined()
        const cards = rules.material(MaterialType.Card)
        expect(cards.location(LocationType.Hand).length, context).toBe(0)
        // Every coin is worth what the memory says, although it is hidden from the others during the game
        for (const player of rules.players) {
          expect(Number.isInteger(rules.getScore(player)), context).toBe(true)
          const coins = rules.material(MaterialType.Coin).player(player).getItems<Coin>().map((coin) => Coins[coin.id].value)
          expect(rules.remind(Memory.TotalCoinValue, player), context).toBe(coins.reduce((sum, value) => sum + value, 0))
          expect(new Score(rules.game, player).maximumCoinValue, context).toBe(Math.max(...coins))
          expect(new CoinGains(rules.game, player).highCoins, context).toBe(coins.filter((value) => value >= 15).length)
        }
        expect(cards.location(LocationType.CommandZone).id(({ front }: CardId) => isHero(front!) || isCampCard(front!) || isMythology(front!) || isAse(front!)).length).toBe(cards.location(LocationType.CommandZone).length)
      }
      const unseen = (Object.values(RuleId).filter((id) => typeof id === 'number') as RuleId[]).filter((id) => !seen.has(id) && !onlyWith.some(({ option, first, last }) => !(option in variant) && id >= first && id <= last))
      expect(unseen.map((id) => RuleId[id])).toEqual([])
    }, 60000)
  }
})
