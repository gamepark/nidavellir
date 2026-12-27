import { isMoveItemType, isRoll, isShuffle, MaterialGame, MaterialMove } from '@gamepark/rules-api'
import { LocationType } from '../material/LocationType'
import { MaterialType } from '../material/MaterialType'
import { NidavellirOptions } from '../NidavellirOptions'
import { NidavellirRules } from '../NidavellirRules'
import { NidavellirSetup } from '../NidavellirSetup'
import { PlayerId } from '../player/Player'

export type TestRules = NidavellirRules
export type Move = MaterialMove<PlayerId, MaterialType, LocationType>

/** The same seed always gives the same game */
export const seedRandom = (seed: number) => {
  let state = seed
  Math.random = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const setup = (options: NidavellirOptions) => new NidavellirRules(new NidavellirSetup().setup(options) as MaterialGame<PlayerId, MaterialType, LocationType>)

/** Plays a move and everything that follows it */
export const run = (rules: TestRules, move: Move, watch?: (rules: TestRules, move: Move) => void) => {
  const played = (isShuffle(move) || isRoll(move) ? rules.randomize(move as never) : move) as Move
  const consequences = rules.play(played as never) as Move[]
  watch?.(rules, played)
  for (const consequence of consequences) run(rules, consequence, watch)
}

/** Whoever bids never takes a coin back: the game goes on */
export const getUsefulMoves = (rules: TestRules, player: PlayerId): Move[] => {
  const moves = rules.getLegalMoves(player) as Move[]
  const free = moves.filter(
    (move) =>
      isMoveItemType(MaterialType.Coin)(move) &&
      move.location.type === LocationType.PlayerBoard &&
      rules.material(MaterialType.Coin).getItem(move.itemIndex).location.type === LocationType.Hand &&
      !rules.material(MaterialType.Coin).location(LocationType.PlayerBoard).player(player).locationId(move.location.id).length
  )
  return free.length ? free : moves
}

export const playGame = (options: NidavellirOptions, seed: number, watch?: (rules: TestRules, move: Move) => void, choose = (moves: Move[], _rules: TestRules) => moves[Math.floor(Math.random() * moves.length)]) => {
  seedRandom(seed)
  const rules = setup(options)
  for (let i = 0; i < 5000 && !rules.isOver(); i++) {
    const automatic = rules.getAutomaticMoves() as Move[]
    if (automatic.length) {
      automatic.forEach((move) => run(rules, move, watch))
      continue
    }
    const player = rules.game.players.find((p) => rules.isTurnToPlay(p) && rules.getLegalMoves(p).length > 0)
    if (player === undefined) throw new Error(`Seed ${seed}: nothing to play in rule ${JSON.stringify(rules.game.rule)}, memory ${JSON.stringify(rules.game.memory)}`)
    run(rules, choose(getUsefulMoves(rules, player), rules), watch)
  }
  return rules
}
