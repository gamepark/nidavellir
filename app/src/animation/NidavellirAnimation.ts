import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { and, isRule, MaterialGameAnimations } from '@gamepark/react-game'
import { isEndPlayerTurn, isMoveItem, isMoveItemType, isShuffle } from '@gamepark/rules-api'
import { isChosenCard, isGivenCoin, isGreatGain, isMyChoice, showcaseLocator, startLocator } from './showcase'
import { sharpCss } from './sharpCss'

class NidavellirAnimations extends MaterialGameAnimations {
  getItemAnimation(...[context, animation, action, boundaries]: Parameters<MaterialGameAnimations['getItemAnimation']>) {
    const css = super.getItemAnimation(context, animation, action, boundaries)
    const { move } = animation
    const isShowcased = isMoveItem(move) && move.itemType === context.type && move.itemIndex === context.index && [isGreatGain, isChosenCard, isGivenCoin].some((isShown) => isShown(move, context.rules))
    return css && isShowcased ? [css, sharpCss] : css
  }
}

export const nidavellirAnimations = new NidavellirAnimations()

// Coins in hand and the age decks are shuffled so that nobody can track a hidden item.
// Pure protection, nothing for the players to watch: no animation, and no shuffle sound either.
nidavellirAnimations.configure(isShuffle).skip()

nidavellirAnimations
  .configure((move) => isMoveItemType(MaterialType.Card)(move) && move.location.type === LocationType.Tavern)
  .duration(300)

nidavellirAnimations
  .configure(and(
    isRule(RuleId.EnterDwarves),
    (move) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === LocationType.Hand
  ))
  .duration(300)

// You place your coins one after the other: they must not make you wait
nidavellirAnimations
  .configure(and(isRule(RuleId.Bids), isMoveItemType(MaterialType.Coin)))
  .duration(300)

// The table changes when you are done, and when the first tavern opens: your last coin, or the one of the last player, lands before
nidavellirAnimations
  .configure(and(isRule(RuleId.Bids), (move, { rules, player }) => isEndPlayerTurn(move) && (move.player === player || rules.game.rule?.players?.length === 1)))
  .duration(600)

// The two coins of an exchange turn over, one after the other: what matters is what they become
nidavellirAnimations
  .configure(and(isRule(RuleId.TradeCoin), (move, { rules }) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === rules.material(MaterialType.Coin).getItem(move.itemIndex)?.location.type))
  .duration(350)

// Your own choice, straight to its place
nidavellirAnimations
  .configure((move, { rules, player }) => isMyChoice(move, rules, player))
  .duration(600)
  .flat()
  .through({ at: 0, locator: startLocator })

// A card grows in the middle of the screen, stops there, then goes to its place
nidavellirAnimations
  .configure((move, { rules, player }) => isGreatGain(move, rules) && !isMyChoice(move, rules, player))
  .duration(2400)
  .flat()
  .through({ at: 0, locator: startLocator }, { at: 0.22, locator: showcaseLocator }, { at: 0.72, locator: showcaseLocator })

// The cards of the taverns come all the time, and a coin given back is only half of the exchange: the same, faster
nidavellirAnimations
  .configure((move, { rules, player }) => (isChosenCard(move, rules) || isGivenCoin(move, rules)) && !isMyChoice(move, rules, player))
  .duration(1400)
  .flat()
  .through({ at: 0, locator: startLocator }, { at: 0.28, locator: showcaseLocator }, { at: 0.62, locator: showcaseLocator })
