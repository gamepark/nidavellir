import { Card, CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { isDeleteItemType, isMoveItemType, MaterialGame, MaterialItem } from '@gamepark/rules-api'
import { uniq } from 'es-toolkit'
import { fitCards } from './fitCards'
import { Places } from './places'
import { cardRatio, center, getNeededView, getOpenView, getPlaces, Rect, TableContext, View } from './TableLayout'

/** The cards of the game that leave their place to lie on a panel, over the taverns, while you decide what becomes of them */
export type Spread = { rect: Rect; cardWidth: number; cards: { index: number; item: MaterialItem; x: number; y: number }[] }

/** In em of the table */
const gap = 1.8
export const spreadPadding = { landscape: 3, portrait: 1.6 }

/** Every card of the table asks for it: the same state gives the same answer */
const spreads = new WeakMap<MaterialGame, { player?: number; places: Places; spread?: Spread }>()

export const getSpread = (context: TableContext): Spread | undefined => {
  const view = getOpenView(context)
  if ((view !== View.LoseCard && view !== View.Class) || view !== getNeededView(context)) return undefined
  const { rules, player } = context
  const places = getPlaces()
  const known = spreads.get(rules.game)
  if (known && known.player === player && known.places === places) return known.spread
  const spread = view === View.LoseCard ? spreadCardsToLose(context) : spreadCardToPlace(context)
  spreads.set(rules.game, { player, places, spread })
  return spread
}

const getMovableCards = ({ rules, player }: TableContext, destination: LocationType) =>
  uniq(
    rules
      .getLegalMoves(player!)
      .filter(isMoveItemType(MaterialType.Card))
      .filter((move) => move.location.type === destination)
      .map((move) => move.itemIndex)
  )

const spreadCardsToLose = (context: TableContext): Spread | undefined => {
  const { rules, player } = context
  // In the order of the columns, then of the ranks
  const cards = rules
    .material(MaterialType.Card)
    .location(LocationType.Army)
    .player(player)
    .index(getMovableCards(context, LocationType.Discard))
    .sort(
      (card) => card.location.id,
      (card) => card.location.x!
    ).entries
  if (!cards.length) return
  const { isPortrait, panels } = getPlaces()
  const rect = panels.getOverTaverns(context)
  const canUseThor = rules.getLegalMoves(player!).some(isDeleteItemType(MaterialType.PowerToken))
  // Between the title and the button of Thor. The plates go a little over the bottom of the cards
  const top = isPortrait ? 11.5 : 11
  const height = rect.height - top - 3.5 - (canUseThor ? (isPortrait ? 8.5 : 6) : 0)
  const { width, perLine } = fitCards(cards.length, rect.width - 5, height, isPortrait ? 17 : 24, gap)
  const cardHeight = width * cardRatio
  const lines = Math.ceil(cards.length / perLine)
  const middle = center({ ...rect, y: rect.y + top, height })
  return {
    rect,
    cardWidth: width,
    cards: cards.map(([index, item], position) => {
      const line = Math.floor(position / perLine)
      const inLine = Math.min(perLine, cards.length - line * perLine)
      return {
        index,
        item,
        x: middle.x + ((position % perLine) - (inLine - 1) / 2) * (width + gap),
        y: middle.y + (line - (lines - 1) / 2) * (cardHeight + gap)
      }
    })
  }
}

const spreadCardToPlace = (context: TableContext): Spread | undefined => {
  const { rules } = context
  const [index] = getMovableCards(context, LocationType.Army)
  if (index === undefined) return
  const item = rules.material(MaterialType.Card).getItem<CardId>(index)
  // It has just been placed, and the rule is not over yet. Only Ylud goes from one class to another
  if (item.location.type === LocationType.Army && (item.id.front !== Card.Ylud || rules.remind(Memory.YludPlayed))) return
  const { isPortrait, panels } = getPlaces()
  const rect = panels.getOverTaverns(context)
  const cardWidth = isPortrait ? 15 : Math.min(26, (rect.height - 5) / cardRatio)
  const padding = isPortrait ? spreadPadding.portrait : spreadPadding.landscape
  return { rect, cardWidth, cards: [{ index, item, x: rect.x + padding + cardWidth / 2, y: rect.y + rect.height / 2 }] }
}
