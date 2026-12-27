import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { and, isRule, MaterialGameAnimations, MaterialTutorial } from '@gamepark/react-game'
import { AnimationStep } from '@gamepark/react-client'
import { isEndPlayerTurn, isMoveItem, isMoveItemType, isSetTutorialStep, isShuffle, isStartPlayerTurn, isStartRule } from '@gamepark/rules-api'
import { getLanding, isChosenCard, isCoinOutOfSight, isDealtOutOfSight, isGivenCoin, isGreatGain, showcaseLocator, startLocator } from './showcase'
import { sharpCss } from './sharpCss'

/** In seconds, before and after the table goes to the next tavern: time to see what the last player took, then to look at the new coins before they turn over */
const nextTavern = { before: 0.6, after: 0.8 }

/** In seconds, to see what has just been played before the tutorial shows something else, or covers it with a text */
const tutorialPause = 0.9

const isTutorialPause = (nextStep: number, { game, tutorial }: Parameters<MaterialGameAnimations['getDuration']>[1]) => {
  if (!game.tutorial?.stepComplete || !tutorial) return false
  const { steps } = tutorial as MaterialTutorial
  const current = steps[game.tutorial.step]
  const next = steps[nextStep]
  return next !== undefined && (next.view !== current?.view || (!current?.popup && !!next.popup))
}

class NidavellirAnimations extends MaterialGameAnimations {
  getDuration(...[move, context]: Parameters<MaterialGameAnimations['getDuration']>) {
    if (isSetTutorialStep(move)) return context.step === AnimationStep.BEFORE_MOVE && isTutorialPause(move.step, context) ? tutorialPause : 0
    if (isStartRule(move) && move.id === RuleId.BidRevelation) {
      if (context.step === AnimationStep.BEFORE_MOVE) return nextTavern.before
      return context.step === AnimationStep.AFTER_MOVE ? nextTavern.after : 0
    }
    return super.getDuration(move, context)
  }

  getItemAnimation(...[context, animation, action, boundaries]: Parameters<MaterialGameAnimations['getItemAnimation']>) {
    const { move } = animation
    const isMoving = isMoveItem(move) && move.itemType === context.type && move.itemIndex === context.index
    // The rest of the table, pieces included, goes to its new place all together, once the piece that moves is there
    if (isMoveItem(move) && !isMoving && context.rules.material(context.type).getItem(context.index)?.location.parent === undefined) return undefined
    const css = super.getItemAnimation(context, animation, action, boundaries)
    const isShowcased = isMoving && [isGreatGain, isChosenCard, isGivenCoin].some((isShown) => isShown(move, context.rules))
    return css && isShowcased ? [css, sharpCss] : css
  }
}

export const nidavellirAnimations = new NidavellirAnimations()

// Coins in hand and the age decks are shuffled so that nobody can track a hidden item.
// Pure protection, nothing for the players to watch: no animation, and no shuffle sound either.
nidavellirAnimations.configure(isShuffle).skip()

// While you look at an army on a vertical screen, the taverns and the camp are not there: nothing to watch, and no time to wait
nidavellirAnimations.configure(isDealtOutOfSight).skip()
nidavellirAnimations.configure(isCoinOutOfSight).skip()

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

// One after the other, but five players must not wait too long
nidavellirAnimations
  .configure(and(isRule(RuleId.BidRevelation), isMoveItemType(MaterialType.Coin)))
  .duration(700)

// The last coin revealed can be read, then the coins and the names go to the order of the turn, all together
nidavellirAnimations
  .configure(and(isRule(RuleId.BidRevelation), isStartPlayerTurn))
  .duration(400)

// The two coins of an exchange do not turn over, neither to be shown nor to be hidden again: what matters is the one that leaves, then the one that comes
nidavellirAnimations
  .configure(and(isRule(RuleId.TradeCoin), (move, { rules }) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === rules.material(MaterialType.Coin).getItem(move.itemIndex)?.location.type))
  .skip()

// A card grows in the middle of the screen, stops there, then goes to its place
nidavellirAnimations
  .configure((move, { rules }) => isGreatGain(move, rules))
  .duration(2400)
  .trajectory(({ player }, move) => ({
    elevation: false,
    waypoints: [{ at: 0, locator: startLocator }, { at: 0.22, locator: showcaseLocator }, { at: 0.72, locator: showcaseLocator }, ...getLanding(move, player)]
  }))

// The cards of the taverns come all the time, and a coin given back is only half of the exchange: the same, faster
nidavellirAnimations
  .configure((move, { rules }) => isChosenCard(move, rules) || isGivenCoin(move, rules))
  .duration(1400)
  .flat()
  .through({ at: 0, locator: startLocator }, { at: 0.28, locator: showcaseLocator }, { at: 0.62, locator: showcaseLocator })
