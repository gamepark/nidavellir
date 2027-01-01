import { css } from '@emotion/react'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ItemContext, RoundTokenDescription, shineEffect, SoundKit } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { getNextBid, getSelectedCoin, isLateBidding } from '../locator/tableState'
import Images from '../images/Images'
import { goldCss } from '../theme/goldCss'
import { CoinHelpButton } from './CoinHelpButton'
import { CoinHelp } from './rules/CoinHelp'

export class CoinDescription extends RoundTokenDescription {
  diameter = 4
  soundKit = SoundKit.Coin
  backImage = Images.TokenBack
  images = {
    [Coin.Coin0]: Images.Bronze0,
    [Coin.Coin2]: Images.Bronze2,
    [Coin.Coin3]: Images.Bronze3,
    [Coin.Coin4]: Images.Bronze4,
    [Coin.Coin5]: Images.Bronze5,
    [Coin.GoldCoin5]: Images.Gold5,
    [Coin.GoldCoin6]: Images.Gold6,
    [Coin.GoldCoin7]: Images.Gold7,
    [Coin.GoldCoin8]: Images.Gold8,
    [Coin.GoldCoin9]: Images.Gold9,
    [Coin.GoldCoin10]: Images.Gold10,
    [Coin.GoldCoin11]: Images.Gold11,
    [Coin.GoldCoin12]: Images.Gold12,
    [Coin.GoldCoin13]: Images.Gold13,
    [Coin.GoldCoin14]: Images.Gold14,
    [Coin.GoldCoin15]: Images.Gold15,
    [Coin.GoldCoin16]: Images.Gold16,
    [Coin.GoldCoin17]: Images.Gold17,
    [Coin.GoldCoin18]: Images.Gold18,
    [Coin.GoldCoin19]: Images.Gold19,
    [Coin.GoldCoin20]: Images.Gold20,
    [Coin.GoldCoin21]: Images.Gold21,
    [Coin.GoldCoin22]: Images.Gold22,
    [Coin.GoldCoin23]: Images.Gold23,
    [Coin.GoldCoin24]: Images.Gold24,
    [Coin.GoldCoin25]: Images.Gold25,
    [Coin.HuntingMasterCoin]: Images.GreenCoin
  }

  help = CoinHelp

  /** On a phone, the picture leaves the screen to the text and to the buttons */
  getHelpDisplayExtraCss(item: MaterialItem, context: ItemContext) {
    return [super.getHelpDisplayExtraCss(item, context), helpPictureCss]
  }

  getHighlightCss() {
    return [shineEffect, goldCss(0.13)]
  }

  /**
   * While you bid, you touch a coin of your hand to select it, then the place where it goes: a place that is taken swaps the coins.
   * With nothing selected, a coin you already placed comes back in your hand. You can still drag any coin anywhere
   */
  canShortClick(move: MaterialMove, context: ItemContext) {
    if (!isMoveItemType(MaterialType.Coin)(move)) return super.canShortClick(move, context)
    const { rules, index } = context
    const { location } = rules.material(MaterialType.Coin).getItem(index)
    // With Uline, there is only one place to go
    if (isLateBidding(context)) return move.itemIndex === index && location.type === LocationType.Hand
    if (rules.game.rule?.id !== RuleId.Bids) return super.canShortClick(move, context)
    // The last two coins already lie on the pouch: there is no place left to touch
    if (location.type === LocationType.Hand) return isOnlyPouchLeft(context) && move.itemIndex === index && move.location.id === getNextBid(context)
    const selected = getSelectedCoin(context)
    if (selected === undefined) return move.itemIndex === index && move.location.type === LocationType.Hand
    return move.itemIndex === selected && move.location.type === LocationType.PlayerBoard && move.location.id === location.id
  }

  /** The framework selects an item that has a menu, one at a time, and unselects it when the menu is gone. The places are the menu: this one only brings the help */
  getItemMenu(item: MaterialItem, context: ItemContext, legalMoves: MaterialMove[]) {
    const { rules, index } = context
    const isSelectable = rules.game.rule?.id === RuleId.Bids && !isOnlyPouchLeft(context) && item.location.type === LocationType.Hand
    // While another player bids, nothing is legal for a moment: the coin stays selected
    return isSelectable && (item.selected || legalMoves.some((move) => isMoveItemType(MaterialType.Coin)(move) && move.itemIndex === index)) ? <CoinHelpButton item={item} context={context} /> : undefined
  }

  canDrag(move: MaterialMove, context: ItemContext): boolean {
    const { index } = context
    return super.canDrag(move, context) || (isCustomMoveType(CustomMoveType.TradeCoins)(move) && move.data.includes(index))
  }

  getLocations(item: MaterialItem, { rules, index }: ItemContext) {
    if (item.id === undefined || rules.game.rule?.id !== RuleId.TradeCoin || item.location.type !== LocationType.Hand) return []
    return [{ type: LocationType.Coin, parent: index }]
  }

  /** During an exchange, the coins are shown and hidden again at once */
  getItemExtraCss(item: MaterialItem, context: ItemContext) {
    return [super.getItemExtraCss(item, context), context.rules.game.rule?.id === RuleId.TradeCoin && stillCss]
  }

  isFlippedOnTable(item: MaterialItem, context: ItemContext) {
    if (this.isFlipped(item, context)) return true
    const { rules, player } = context
    const rule = rules.game.rule
    const isTransform = (rule?.id === RuleId.TransformCoin || rule?.id === RuleId.Grid) && rule.player === player
    // Your own bids stay face up for you
    return item.location.type === LocationType.PlayerBoard && !item.location.rotation && !isTransform && item.location.player !== player
  }
}

const helpPictureCss = css`
  @media (orientation: portrait) {
    font-size: min(3.2vh, 7vw);
  }
`

const stillCss = css`
  transition: none !important;
`

/** Every tavern has its coin */
const isOnlyPouchLeft = (context: ItemContext) => (getNextBid(context) ?? 0) > PlayerBoardSpace.ShiningHorse

export const coinDescription = new CoinDescription()
