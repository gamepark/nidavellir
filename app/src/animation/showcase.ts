import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { getItemFromContext, ItemContext, Locator } from '@gamepark/react-game'
import { isMoveItemType, MaterialItem, MaterialMove, MaterialRules } from '@gamepark/rules-api'
import { coinDescription } from '../material/CoinDescription'
import { cardDescription } from '../material/DwarfCardDescription'
import { getPlaces, stageDepth } from '../locator/TableLayout'

type Rules = Pick<MaterialRules, 'material' | 'game'>

const coinShowcaseSize = 26

const armyLocations = [LocationType.Army, LocationType.CommandZone, LocationType.Captured]
/** What is chosen in a dialog */
const dialogLocations = [LocationType.HeroesDeck, LocationType.Hand, LocationType.Discard, LocationType.Reserve]

/** A coin of the treasure that goes to a player */
const isGainedCoin = (move: MaterialMove, rules: Rules) =>
  isMoveItemType(MaterialType.Coin)(move) &&
  [LocationType.Hand, LocationType.PlayerBoard].includes(move.location.type!) &&
  rules.material(MaterialType.Coin).getItem(move.itemIndex)?.location.type === LocationType.Treasure

/** The coin a player gives back for a better one, to the treasure or out of the game when it is a starting coin: everybody sees which one it was, before the new one comes */
export const isGivenCoin = (move: MaterialMove, rules: Rules) =>
  isMoveItemType(MaterialType.Coin)(move) &&
  [LocationType.Treasure, LocationType.Discard].includes(move.location.type!) &&
  rules.material(MaterialType.Coin).getItem(move.itemIndex)?.location.type !== LocationType.Treasure

/** A hero, a distinction or a new coin: it is rare, everybody has the time to read it */
export const isGreatGain = (move: MaterialMove, rules: Rules) =>
  isGainedCoin(move, rules) ||
  (isMoveItemType(MaterialType.Distinction)(move) && move.location.type === LocationType.CommandZone) ||
  (isMoveItemType(MaterialType.Card)(move) && getOrigin(move.itemIndex, rules) === LocationType.HeroesDeck)

/** A card that somebody chooses. Not when it was dragged: the player already brought it to its place */
export const isChosenCard = (move: MaterialMove, rules: Rules) => {
  if (!isMoveItemType(MaterialType.Card)(move)) return false
  if (rules.game.droppedItems?.some(({ type, index }) => type === MaterialType.Card && index === move.itemIndex)) return false
  const origin = getOrigin(move.itemIndex, rules)
  if (origin === LocationType.Tavern && move.location.type === LocationType.Discard) return rules.game.rule?.id === RuleId.ElvalandTurn
  return origin !== LocationType.Army && armyLocations.includes(move.location.type!)
}

const getOrigin = (index: number, rules: Rules): LocationType | undefined => rules.material(MaterialType.Card).getItem(index)?.location.type

/** Where the card is before it goes. The one you choose in a dialog comes from there, in the middle of the screen */
class StartLocator extends Locator<PlayerId, MaterialType, LocationType> {
  placeItem(_item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>) {
    const item = getItemFromContext(context)
    if (context.type === MaterialType.Card && dialogLocations.includes(item.location.type) && context.rules.getActivePlayer() === context.player) {
      return showcaseLocator.placeItem(item, context)
    }
    const [, ...transforms] = context.material[context.type]!.getItemTransform(item, context)
    return transforms
  }
}

/** Where it stops on its way, large in the middle of the screen, for everybody to see it */
class ShowcaseLocator extends Locator<PlayerId, MaterialType, LocationType> {
  placeItem(_item: MaterialItem<PlayerId, LocationType>, { type }: ItemContext<PlayerId, MaterialType, LocationType>) {
    const { table, isPortrait } = getPlaces()
    const cardWidth = isPortrait ? 34 : 32
    const scale = type === MaterialType.Coin ? coinShowcaseSize / coinDescription.diameter : cardWidth / cardDescription.width
    return [`translate3d(${(table.xMin + table.xMax) / 2}em, ${(table.yMin + table.yMax) / 2}em, ${stageDepth + 10}em)`, `scale(${scale})`]
  }
}

export const startLocator = new StartLocator()
export const showcaseLocator = new ShowcaseLocator()
