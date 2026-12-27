import { isDeleteItemType, isMoveItemType, ItemMove, MaterialMove, MaterialRulesPart, MoveItem } from '@gamepark/rules-api'
import { Card, CardId, Cards, isAnyClassCard, isAse, isGiant, isHero, isValkyrie } from '../../cards/Cards'
import { MythologyDescription } from '../../cards/MythologyCards'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { PlayerId } from '../../player/Player'
import { isExchangeCoin } from '../../utils/coin.utils'
import { Memory } from '../Memory'
import { RuleId } from '../RuleId'
import { Mythology } from './Mythology'

/** What always follows a card or a distinction that changes hands, whatever the rule: the tokens that come with it, and the progress of the Valkyries */
export class ExpansionEffects extends MaterialRulesPart {
  /** Before the move is applied: the card is still where it comes from */
  getConsequences(move: ItemMove): MaterialMove[] {
    if (isMoveItemType(MaterialType.Distinction)(move) && move.location.type === LocationType.CommandZone) {
      return new Mythology(this.game).advance(move.location.player, Card.Hildr)
    }
    if (isDeleteItemType(MaterialType.Card)(move)) return this.releaseReservation(move.itemIndex)
    if (isMoveItemType(MaterialType.Coin)(move)) this.countLostCoin(move)
    if (!isMoveItemType(MaterialType.Card)(move) || move.location.type === undefined) return []
    const item = this.material(MaterialType.Card).getItem<CardId>(move.itemIndex)
    if (item.location.type === move.location.type) return []
    const moves = item.location.type === LocationType.Tavern ? this.releaseReservation(move.itemIndex) : []
    const player = move.location.player
    const card = item.id.front
    if (player === undefined || card === undefined) return moves
    if (move.location.type === LocationType.CommandZone) moves.push(...this.getTokens(card, move.itemIndex, player))
    if (card === Card.Jarnglofi) moves.push(...this.getExchangeCoinMoves(player, true))
    if (move.location.type === LocationType.Army && !isAnyClassCard(card)) moves.push(...this.getOlrunMoves(player, move.location.id))
    if (isHero(card) && item.location.type === LocationType.HeroesDeck && this.game.rule?.id === RuleId.RecruitHero) moves.push(...new Mythology(this.game).advance(player, Card.Sigrdrifa))
    return moves
  }

  /** Járnglófi: the total changes when the coin is seen. The usual exchange coin is worth nothing */
  countLostCoin(move: MoveItem) {
    if (move.location.type !== LocationType.Discard) return
    const { id = move.reveal?.id, location } = this.material(MaterialType.Coin).getItem<Coin>(move.itemIndex)
    if (id === Coin.HuntingMasterCoin) this.memorize(Memory.TotalCoinValue, (total: number) => total - Coins[Coin.HuntingMasterCoin].value, location.player)
  }

  /** The card Loki reserved has been taken, or leaves the game */
  releaseReservation(cardIndex: number): MaterialMove[] {
    return this.material(MaterialType.PowerToken).parent(cardIndex).deleteItems()
  }

  getTokens(card: Card, parent: number, player: PlayerId): MaterialMove[] {
    const location = { type: LocationType.OnCard, parent, player }
    if (isAse(card)) return [this.material(MaterialType.PowerToken).createItem({ location })]
    if (isGiant(card)) return [this.material(MaterialType.CaptureToken).createItem({ id: (Cards[card] as MythologyDescription).captures, location })]
    if (isValkyrie(card)) return [this.material(MaterialType.ForceToken).createItem({ location: { ...location, x: 0 } })]
    return []
  }

  getOlrunMoves(player: PlayerId, type: number): MaterialMove[] {
    if (!this.material(MaterialType.ClassToken).player(player).id(type).length) return []
    return new Mythology(this.game).advance(player, Card.Olrun)
  }

  /**
   * Járnglófi: the exchange coin is lost.
   * When it is the bid of the current tavern, it stays there until the end of this tavern: it only tells the order of the turn, and exchanges nothing.
   */
  getExchangeCoinMoves(player: PlayerId, keepCurrentBid = false): MaterialMove[] {
    const coin = this.material(MaterialType.Coin)
      .player(player)
      .filter((item) => (item.id === Coin.Coin0 || item.id === Coin.HuntingMasterCoin) && isExchangeCoin(item))
    const item = coin.getItem<Coin>()
    if (!item) return []
    if (keepCurrentBid && item.location.type === LocationType.PlayerBoard && item.location.rotation && item.location.id === this.remind(Memory.Tavern)) return []
    return [coin.moveItem({ type: LocationType.Discard, id: MaterialType.Coin })]
  }
}
