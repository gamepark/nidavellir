// @vitest-environment node
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { wrapRulesWithTutorial } from '@gamepark/react-game/dist/components/tutorial/TutorialRulesWrapper'
import { applyAutomaticMoves, MaterialMove, MoveKind, playAction } from '@gamepark/rules-api'
import { describe, expect, it, vi } from 'vitest'
import { Tutorial } from './Tutorial'

// The whole framework reads the browser when it is imported: only the tutorial is needed here
vi.mock('@gamepark/react-game', async () => ({
  ...(await import('@gamepark/react-game/dist/components/tutorial/MaterialTutorial')),
  ...(await import('@gamepark/react-game/dist/components/view/GameViews'))
}))

const me = 1
const tutorial = new Tutorial()
wrapRulesWithTutorial(tutorial as never, NidavellirRules as never)

describe('Tutorial', () => {
  it('plays the whole script', () => {
    const rules = new NidavellirRules(tutorial.setupTutorial()[0] as never)
    applyAutomaticMoves(rules as never)
    for (let turns = 0; rules.game.tutorial!.step < tutorial.steps.length; turns++) {
      const step = rules.game.tutorial!.step
      expect(turns, `stuck at step ${step}`).toBeLessThan(200)
      const player = tutorial.steps[step].move?.player ?? me
      const moves = rules.getLegalMoves(player) as MaterialMove[]
      const gameMoves = moves.filter((move) => move.kind !== MoveKind.LocalMove)
      expect(moves.length, `nothing to play at step ${step} (rule ${rules.game.rule?.id})`).toBeGreaterThan(0)
      playAction(rules as never, (gameMoves[0] ?? moves[0]) as never, player)
      applyAutomaticMoves(rules as never)
    }
    expect(rules.material(MaterialType.Card).location(LocationType.Army).player(me)).toHaveLength(6)
  })
})
