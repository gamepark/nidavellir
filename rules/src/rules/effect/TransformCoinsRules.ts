import { CustomMove, isCustomMoveType, isMoveItemType, isStartPlayerTurn, ItemMove, Material, MaterialItem, MaterialMove, RuleMove } from '@gamepark/rules-api'
import { uniq } from 'es-toolkit'
import { CoinColor } from '../../coins/CoinDescription'
import { Coins } from '../../coins/Coins'
import { Coin } from '../../material/Coin'
import { LocationType } from '../../material/LocationType'
import { MaterialType } from '../../material/MaterialType'
import { CustomMoveType } from '../../moves/CustomMoveType'
import { isExchangeCoin } from '../../utils/coin.utils'
import { CoinTransformations, Memory } from '../Memory'
import PlayerTurn from '../helpers/PlayerTurn'
import { TransformCoinRules } from './TransformCoinRules'

export type TransformCoinData = { coin: number; bonus: number }

/** Several coins are transformed one after the other. What leaves no choice is played at once */
export abstract class TransformCoinsRules extends TransformCoinRules {
  /** One bonus per transformation */
  abstract get bonuses(): number[]

  /** The coins that can be transformed now, among those that were not yet */
  abstract getCoins(coins: Material): Material

  onRuleStart(): MaterialMove[] {
    this.memorize<CoinTransformations>(Memory.CoinTransformations, { given: [], coins: [] })
    return this.nextMoves
  }

  onRuleEnd(move?: RuleMove) {
    this.forget(Memory.CoinTransformations)
    if (this.isUnknown && move && isStartPlayerTurn(move)) new PlayerTurn(this.game, this.player).followPending(move.id)
    return super.onRuleEnd(move)
  }

  /** Only what everybody saw is memorized: the other players do not know the coins, nor what they can get */
  get transformations() {
    return this.remind<CoinTransformations>(Memory.CoinTransformations)
  }

  get remainingBonuses() {
    const bonuses = this.bonuses.slice()
    for (const bonus of this.transformations.given) bonuses.splice(bonuses.indexOf(bonus), 1)
    return bonuses
  }

  /** On the screen of another player: what follows comes from the server */
  get isUnknown() {
    return this.material(MaterialType.Coin).player(this.player).getItems().some((coin) => coin.id === undefined)
  }

  get playerCoins() {
    return this.material(MaterialType.Coin)
      .player(this.player)
      .filter((item) => !isExchangeCoin(item))
  }

  getPlayerMoves(): MaterialMove[] & any {
    const { coins } = this.transformations
    const available = this.getCoins(this.playerCoins.index((index) => !coins.includes(index)))
    return uniq(this.remainingBonuses).flatMap((bonus) => available.getIndexes().map((coin) => this.customMove(CustomMoveType.TransformCoin, { coin, bonus })))
  }

  get nextMoves(): MaterialMove[] {
    if (this.isUnknown) return []
    const moves: MaterialMove[] = this.getPlayerMoves()
    if (moves.length > 1) return []
    if (moves.length === 1) return moves
    return this.endTransformations
  }

  onCustomMove(move: CustomMove): MaterialMove[] {
    if (!isCustomMoveType(CustomMoveType.TransformCoin)(move)) return []
    const { coin, bonus }: TransformCoinData = move.data
    const { given, coins } = this.transformations
    this.memorize<CoinTransformations>(Memory.CoinTransformations, { given: [...given, bonus], coins })
    this.memorize(Memory.TransformBonus, bonus)
    return this.material(MaterialType.Coin)
      .index(coin)
      .moveItems((item: MaterialItem) =>
        Coins[item.id as Coin]?.color === CoinColor.Bronze ? { type: LocationType.Discard, id: MaterialType.Coin } : { type: LocationType.Treasure }
      )
  }

  afterItemMove(move: ItemMove): MaterialMove[] {
    if (isMoveItemType(MaterialType.Coin)(move) && (move.location.type === LocationType.Hand || move.location.type === LocationType.PlayerBoard)) {
      const { given, coins } = this.transformations
      this.memorize<CoinTransformations>(Memory.CoinTransformations, { given, coins: [...coins, move.itemIndex] })
      return this.nextMoves
    }
    return super.afterItemMove(move)
  }

  /** The coins in hand keep their place until the last one is transformed */
  get mustShuffleHand() {
    return false
  }

  get endTransformations(): MaterialMove[] {
    const hand = this.material(MaterialType.Coin).player(this.player).location(LocationType.Hand)
    return [...(hand.length ? [hand.shuffle()] : []), ...this.end]
  }
}
