import { Coin } from '@gamepark/nidavellir/material/Coin'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { TransformCoinData } from '@gamepark/nidavellir/rules/effect/TransformCoinsRules'
import { ExchangeCoin, getJarikaBonus } from '@gamepark/nidavellir/rules/helpers/ExchangeCoin'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { isCustomMoveType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { orderBy } from 'es-toolkit'
import { TableContext } from '../locator/TableLayout'

/** A coin, or two coins to exchange, and what comes instead */
export type CoinChange = { index: number; given: Coin[]; bonus?: number; taken: Coin }
/** What happens to one coin or to several ones, with a single click */
export type CoinOption = { move: MaterialMove; changes: CoinChange[] }

export const isCoinChoice = (move: MaterialMove) => isMoveItemType(MaterialType.Coin)(move) || isCustomMoveType(CustomMoveType.TradeCoins)(move) || isCustomMoveType(CustomMoveType.TransformCoin)(move)

/** Every way to improve a coin, from the lowest result to the highest */
export const getCoinOptions = (moves: MaterialMove[], { rules }: TableContext): CoinOption[] => {
  const coins = rules.material(MaterialType.Coin)
  const getChange = (indexes: number[], bonus?: number): CoinChange => ({
    index: indexes[0],
    given: indexes.map((index) => coins.getItem<Coin>(index).id).sort((a, b) => a - b),
    ...(bonus !== undefined && { bonus: bonus + getJarikaBonus(rules.game, coins.getItem(indexes[0]).location.player) }),
    taken: new ExchangeCoin(rules.game, coins.index(indexes), bonus).treasureCoin.getItem<Coin>()!.id
  })
  const transformations = moves.filter(isCustomMoveType(CustomMoveType.TransformCoin))
  const getData = (move: MaterialMove) => (move as { data: TransformCoinData }).data
  const targets = [...new Set(transformations.map((move) => getData(move).coin))]
  const bonuses = [...new Set(transformations.map((move) => getData(move).bonus))]
  // Two coins for two bonuses: what one gets tells what the other gets
  const isPair = rules.game.rule?.id === RuleId.Vidofnir && targets.length === 2 && bonuses.length === 2
  const options = moves
    .filter((move) => !isPair || getData(move).bonus === Math.max(...bonuses))
    .map((move): CoinOption => {
      if (isCustomMoveType(CustomMoveType.TransformCoin)(move)) {
        const { coin, bonus } = getData(move)
        const other = isPair ? [getChange([targets.find((index) => index !== coin)!], Math.min(...bonuses))] : []
        return { move, changes: [getChange([coin], bonus), ...other] }
      }
      if (isMoveItemType(MaterialType.Coin)(move)) return { move, changes: [getChange([move.itemIndex], rules.remind(Memory.TransformBonus))] }
      return { move, changes: [getChange((move as { data: number[] }).data)] }
    })
  return orderBy(options, [({ changes }) => changes[0].taken, ({ changes }) => changes[0].given[0]], ['asc', 'asc'])
}
