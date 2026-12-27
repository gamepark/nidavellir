import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { MaterialGame, MoveItem } from '@gamepark/rules-api'

/** The scores of a player before and after a card moves */
export const getScores = (game: MaterialGame, move: MoveItem, player: PlayerId): [Score, Score] => {
  const next: MaterialGame = structuredClone(game)
  const cards = next.items[MaterialType.Card]!
  const card = cards[move.itemIndex]
  const { type, id, player: owner } = move.location
  const count = cards.filter(({ location }) => location.type === type && location.player === owner && location.id === id).length
  card.location = { ...move.location, x: count } as typeof card.location
  // The card may be hidden until this move
  if (move.reveal?.id) card.id = move.reveal.id
  return [new Score(game, player), new Score(next, player)]
}

/** The points a card brings right now */
export const getGain = (game: MaterialGame, move: MoveItem, player: PlayerId) => {
  const [before, after] = getScores(game, move, player)
  return after.score - before.score
}
