import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { and, isRule, MaterialGameAnimations, MaterialTutorial } from '@gamepark/react-game'
import { AnimationStep } from '@gamepark/react-client'
import { isEndPlayerTurn, isMoveItem, isMoveItemType, isSetTutorialStep, isShuffle, isStartPlayerTurn, isStartRule, isStartSimultaneousRule, MaterialMove } from '@gamepark/rules-api'
import { getLanding, isChosenCard, isCoinOutOfSight, isDealtOutOfSight, isDrawnToChoose, isGivenCoin, isGreatGain, isMyChoice, showcaseLocator, startLocator } from './showcase'
import { sharpCss } from './sharpCss'
import { isStill } from '../motion/isStill'
import { tavernAnnouncement } from '../table/announcement'

/** In seconds. The card somebody took is in their army: time to see it there before anything else moves, a tavern, a dialog or the next card */
const afterChoice = 0.7
/** The rules that end with a card in an army */
const cardRules: (RuleId | undefined)[] = [RuleId.ElvalandTurn, RuleId.RecruitHero, RuleId.DrawCard, RuleId.Thrud, RuleId.Ylud, RuleId.PlaceSpecialCard, RuleId.Olrun, RuleId.PickCamp, RuleId.PickDiscard, RuleId.Skymir, RuleId.Odin]
/** Then the ring is on the next player, before their card leaves: the computer plays at once */
const beforeChoice = 0.4

const isRuleChange = (move: MaterialMove): move is MaterialMove & { id: RuleId } => isStartRule(move) || isStartPlayerTurn(move) || isStartSimultaneousRule(move)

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
  /** Uline has bid on the tavern that is already open: nothing to announce */
  private isSameTavern = false

  getDuration(...[move, context]: Parameters<MaterialGameAnimations['getDuration']>) {
    if (isSetTutorialStep(move)) return context.step === AnimationStep.BEFORE_MOVE && isTutorialPause(move.step, context) ? tutorialPause : 0
    if (isRuleChange(move)) {
      if (context.step === AnimationStep.BEFORE_MOVE) this.isSameTavern = context.game.rule?.id === RuleId.UlineBid
      if (context.step === AnimationStep.BEFORE_MOVE && cardRules.includes(context.game.rule?.id)) return Math.max(afterChoice, super.getDuration(move, context))
      if (context.step === AnimationStep.AFTER_MOVE && move.id === RuleId.BidRevelation && !this.isSameTavern) return Math.max(tavernAnnouncement, super.getDuration(move, context))
      if (context.step === AnimationStep.AFTER_MOVE && move.id === RuleId.ElvalandTurn) return Math.max(beforeChoice, super.getDuration(move, context))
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

// They are all in the dialog at once, that opens with them
nidavellirAnimations.configure(isDrawnToChoose).skip()

nidavellirAnimations
  .configure((move) => isMoveItemType(MaterialType.Card)(move) && [LocationType.Tavern, LocationType.Camp].includes(move.location.type!))
  .duration(200)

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

// Your own choice, straight to its place
nidavellirAnimations
  .configure((move, { rules, player }) => isMyChoice(move, rules, player))
  .duration(600)
  .flat()
  .through({ at: 0, locator: startLocator })

// A card grows in the middle of the screen, stops there, then goes to its place
nidavellirAnimations
  .configure((move, { rules, player }) => !isStill() && isGreatGain(move, rules) && !isMyChoice(move, rules, player))
  .duration(2400)
  .trajectory(({ player }, move) => ({
    elevation: false,
    waypoints: [{ at: 0, locator: startLocator }, { at: 0.22, locator: showcaseLocator }, { at: 0.72, locator: showcaseLocator }, ...getLanding(move, player)]
  }))

// The cards of the taverns come all the time, and a coin given back is only half of the exchange: the same, faster
nidavellirAnimations
  .configure((move, { rules, player }) => !isStill() && (isChosenCard(move, rules) || isGivenCoin(move, rules)) && !isMyChoice(move, rules, player))
  .duration(1400)
  .flat()
  .through({ at: 0, locator: startLocator }, { at: 0.28, locator: showcaseLocator }, { at: 0.62, locator: showcaseLocator })
