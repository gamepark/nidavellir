import { MaterialHelpProps, useLegalMoves, usePlayerName, useRules } from '@gamepark/react-game'
import { useTranslation } from 'react-i18next'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { FC } from 'react'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { HelpActions } from './HelpActions'
import { FullRule, HelpTitle } from './HelpParts'
import { PlaceCoinButton } from './PlaceCoinButton'
import { isExchangeCoin } from '@gamepark/nidavellir/utils/coin.utils'
import { MaterialItem, isCustomMoveType, isMoveItemType } from '@gamepark/rules-api'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { TradeCoinButton } from './TradeCoinButton'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { TransformCoinButton } from './TransformCoinButton'

export const CoinHelp: FC<MaterialHelpProps> = (props) => {
  const { t } = useTranslation()
  const { item } = props
  const player = usePlayerName(item.location?.player)
  if (item.id === undefined) {
    return (
      <>
        <HelpTitle>{t('rule.coin')}</HelpTitle>
        <p>{t('help.coin.hidden', { player })}</p>
      </>
    )
  }

  const { value } = Coins[item.id as Coin]
  const isExchange = isExchangeCoin(item as MaterialItem)
  return (
    <>
      <HelpTitle>{`${t('rule.coin')} ${value}`}</HelpTitle>
      <p>{t(isExchange ? 'help.exchange' : 'help.coin', { value })}</p>
      <FullRule>
        {isExchange ? (
          <>
            <p>{t('rule.coin.exchange-coin')}</p>
            {item.id === Coin.HuntingMasterCoin && <p>{t('rule.coin.hunting-master')}</p>}
            <p>{t('rule.pouch')}</p>
          </>
        ) : (
          <p>{t('rule.tavern')}</p>
        )}
      </FullRule>
      <PlaceCoinMoves {...props} />
      <TradeCoinsMoves {...props} />
      <TransformCoinsMoves {...props} />
    </>
  )
}

const PlaceCoinMoves: FC<MaterialHelpProps> = (props) => {
  const { itemIndex } = props
  const placeCoins = useLegalMoves(
    (move) =>
      isMoveItemType(MaterialType.Coin)(move) &&
      move.itemIndex === itemIndex &&
      (move.location.type === LocationType.PlayerBoard || move.location.type === LocationType.Hand)
  )
  if (!placeCoins.length) return null

  return (
    <HelpActions>
      {placeCoins.map((move) => (
        <PlaceCoinButton key={JSON.stringify(move)} move={move} {...props} />
      ))}
    </HelpActions>
  )
}

const TradeCoinsMoves: FC<MaterialHelpProps> = (props) => {
  const { itemIndex } = props
  const tradeCoins = useLegalMoves((move) => isCustomMoveType(CustomMoveType.TradeCoins)(move) && move.data.includes(itemIndex))
  if (!tradeCoins.length) return null

  return (
    <HelpActions>
      {tradeCoins.map((move) => (
        <TradeCoinButton key={JSON.stringify(move)} move={move} {...props} />
      ))}
    </HelpActions>
  )
}

const TransformCoinsMoves: FC<MaterialHelpProps> = (props) => {
  const rules = useRules<NidavellirRules>()!
  const transformCoins = useLegalMoves(
    (move) =>
      (rules.game.rule?.id === RuleId.TransformCoin || rules.game.rule?.id === RuleId.Grid) &&
      isMoveItemType(MaterialType.Coin)(move) &&
      (move.location.type === LocationType.Discard || move.location.type === LocationType.Treasure) &&
      move.itemIndex === props.itemIndex
  )

  if (!transformCoins.length) return null

  return (
    <HelpActions>
      {transformCoins.map((move) => (
        <TransformCoinButton key={JSON.stringify(move)} move={move} {...props} />
      ))}
    </HelpActions>
  )
}
