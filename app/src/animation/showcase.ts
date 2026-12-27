import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { getItemFromContext, ItemContext, Locator, MaterialContext } from '@gamepark/react-game'
import { isMoveItemType, Location, MaterialItem, MaterialMove, MaterialRules } from '@gamepark/rules-api'
import { coinDescription } from '../material/CoinDescription'
import { cardDescription } from '../material/DwarfCardDescription'
import { getSpreadPlace } from '../locator/PlacedLocator'
import { getPlaces, isShown, isTavernHidden, stageDepth } from '../locator/TableLayout'

type Rules = Pick<MaterialRules, 'material' | 'game'>

const coinShowcaseSize = 26

const armyLocations = [LocationType.Army, LocationType.CommandZone, LocationType.Captured]
const decks = [LocationType.Age1Deck, LocationType.Age2Deck, LocationType.MythologyDeck, LocationType.CampDeck]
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

/** A hero or a new coin: it is rare, everybody has the time to read it */
export const isGreatGain = (move: MaterialMove, rules: Rules) =>
  isGainedCoin(move, rules) ||
  (isMoveItemType(MaterialType.Card)(move) && getOrigin(move.itemIndex, rules) === LocationType.HeroesDeck)

/** A card that somebody chooses. Not when it was dragged: the player already brought it to its place */
export const isChosenCard = (move: MaterialMove, rules: Rules) => {
  if (!isMoveItemType(MaterialType.Card)(move)) return false
  if (rules.game.droppedItems?.some(({ type, index }) => type === MaterialType.Card && index === move.itemIndex)) return false
  const origin = getOrigin(move.itemIndex, rules)
  if (origin === LocationType.Tavern && move.location.type === LocationType.Discard) return rules.game.rule?.id === RuleId.ElvalandTurn
  return origin !== LocationType.Army && armyLocations.includes(move.location.type!)
}

/** A card dealt to a tavern or to the camp, when this place is not displayed now */
export const isDealtOutOfSight = (move: MaterialMove, context: ItemContext | MaterialContext) => {
  if (!isMoveItemType(MaterialType.Card)(move)) return false
  const { type, id } = move.location
  const { getTavern, getCamp } = getPlaces()
  if (type === LocationType.Tavern) return isTavernHidden(id, context) || !!getTavern(id, context).isSignOnly
  return type === LocationType.Camp && !getCamp(context)?.area
}

/** The cards you draw to choose one, and those you give back: their dialog has shown them */
export const isDrawnToChoose = (move: MaterialMove, { rules, player }: ItemContext | MaterialContext) => {
  if (!isMoveItemType(MaterialType.Card)(move)) return false
  const { location } = rules.material(MaterialType.Card).getItem(move.itemIndex)
  if (move.location.type === LocationType.Hand) return move.location.player === player && decks.includes(location.type)
  return location.type === LocationType.Hand && location.player === player && decks.includes(move.location.type!)
}

/** The coins another player bids, or takes back in hand, while you do not look at this player. An exchange is shown to everybody */
export const isCoinOutOfSight = (move: MaterialMove, context: ItemContext | MaterialContext) => {
  if (!isMoveItemType(MaterialType.Coin)(move)) return false
  const { location } = context.rules.material(MaterialType.Coin).getItem(move.itemIndex)
  if (location.player === context.player || isShown(location.player, context)) return false
  if (move.location.type === LocationType.Hand) return location.type === LocationType.PlayerBoard
  return context.rules.game.rule?.id === RuleId.Bids && location.type === LocationType.Hand
}

/** You choose the coin, or the order of the coins. Khrad, on the other hand, chooses by itself: its coin is still shown */
const improveRules: (RuleId | undefined)[] = [RuleId.TransformCoin, RuleId.Grid, RuleId.Vidofnir, RuleId.Hrungnir]

/** What you have just chosen yourself: you know what it is, it goes straight to its place. The coin you improve too: the panel told you what it becomes. The rest is still shown: a distinction, the coins of an exchange */
export const isMyChoice = (move: MaterialMove, rules: Rules & Pick<MaterialRules, 'getActivePlayer'>, player?: PlayerId) =>
  player !== undefined &&
  rules.getActivePlayer() === player &&
  (isChosenCard(move, rules) || (improveRules.includes(rules.game.rule?.id) && (isGivenCoin(move, rules) || isGainedCoin(move, rules))))

const getOrigin = (index: number, rules: Rules): LocationType | undefined => rules.material(MaterialType.Card).getItem(index)?.location.type

/** A coin that is exchanged never turns over on its way, even when it was hidden or will be */
const faceUp = (transforms: string[]) => transforms.filter((transform) => !transform.startsWith('rotateY'))

/** Where the new coin of another player arrives. It is hidden once it is there */
class LandingLocator extends Locator<PlayerId, MaterialType, LocationType> {
  constructor(private target: Partial<Location<PlayerId, LocationType>>) {
    super()
  }

  placeItem(_item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>) {
    const item = getItemFromContext(context)
    const [, ...transforms] = context.material[context.type]!.getItemTransform({ ...item, location: this.target as Location<PlayerId, LocationType> }, context)
    return faceUp(transforms)
  }
}

export const getLanding = (move: MaterialMove, player?: PlayerId) =>
  isMoveItemType(MaterialType.Coin)(move) && move.location.player !== player ? [{ at: 1, locator: new LandingLocator(move.location) }] : []

/** Where the card is before it goes. The one you choose in a dialog comes from there, in the middle of the screen */
class StartLocator extends Locator<PlayerId, MaterialType, LocationType> {
  placeItem(_item: MaterialItem<PlayerId, LocationType>, context: ItemContext<PlayerId, MaterialType, LocationType>) {
    const item = getItemFromContext(context)
    if (context.type === MaterialType.Card && dialogLocations.includes(item.location.type) && !getSpreadPlace(item, context) && context.rules.getActivePlayer() === context.player) {
      return showcaseLocator.placeItem(item, context)
    }
    const [, ...transforms] = context.material[context.type]!.getItemTransform(item, context)
    return context.type === MaterialType.Coin ? faceUp(transforms) : transforms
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
