import { css } from '@emotion/react'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { ExchangeCoin } from '@gamepark/nidavellir/rules/helpers/ExchangeCoin'
import { isExchangeCoin } from '@gamepark/nidavellir/utils/coin.utils'
import { LocationHelpProps, MaterialComponent, MaterialHelpProps, PlayMoveButton, useLegalMoves, useRules } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Images from '../../images/Images'
import { signs } from '../../material/signs'
import { HelpActions } from '../../material/rules/HelpActions'
import { FullRule, HelpTitle } from '../../material/rules/HelpParts'
import { moveButtonCss } from '../../theme/moveButtonCss'
import { TavernCards } from './TavernCards'

export const PlayerBoardSpaceRules: FC<LocationHelpProps> = (props) => {
  const { location } = props
  const { t } = useTranslation()
  const isTavern = !isPouch(location.id)
  return (
    <>
      <HelpTitle picture={isTavern ? signs[location.id as Tavern] : Images.Pouch}>{t(getSpaceTitleKey(location.id))}</HelpTitle>
      {isTavern && <TavernCards tavern={location.id} />}
      <p>{t(isTavern ? 'help.tavern' : 'help.pouch')}</p>
      <FullRule>
        <p>{t(isTavern ? 'rule.tavern' : 'rule.pouch')}</p>
      </FullRule>
      <PlaceCoinMoves {...props} />
    </>
  )
}

const PlaceCoinMoves: FC<LocationHelpProps> = (props) => {
  const { location } = props
  const rules = useRules<NidavellirRules>()!
  const placeCoins = useLegalMoves<MoveItem>(
    (move) => isMoveItemType(MaterialType.Coin)(move) && move.location.type === LocationType.PlayerBoard && move.location.id === location.id
  )
  if (!placeCoins.length) return null
  const coins = rules.material(MaterialType.Coin)
  // The other coin of the pouch: together they make the coin of the exchange
  const pouch = isPouch(location.id)
    ? coins
        .player(coins.getItem<Coin>(placeCoins[0].itemIndex).location.player)
        .location(LocationType.PlayerBoard)
        .locationId((id) => isPouch(id as PlayerBoardSpace) && id !== location.id)
    : undefined
  const getTraded = (index: number) => {
    const other = pouch?.getItem<Coin>()
    if (!pouch || !other || pouch.getIndex() === index) return
    const pair = coins.index([index, pouch.getIndex()])
    if (pair.filter(isExchangeCoin).length) return
    return { other: other.id, taken: new ExchangeCoin(rules.game, pair).treasureCoin.getItem<Coin>()!.id }
  }

  return (
    <HelpActions>
      {placeCoins
        .map((move) => ({ move, item: rules.material(move.itemType).getItem<Coin>(move.itemIndex) }))
        .sort((a, b) => Coins[a.item.id].value - Coins[b.item.id].value)
        .map(({ move, item }) => (
          <PlaceCoinHereButton key={JSON.stringify(move)} move={move} itemType={move.itemType} itemIndex={move.itemIndex} item={item} traded={getTraded(move.itemIndex)} {...props} />
        ))}
    </HelpActions>
  )
}

type PlaceCoinHereButtonProps = {
  move: MoveItem
  /** What the exchange would give, with the other coin of the pouch */
  traded?: { other: Coin; taken: Coin }
} & MaterialHelpProps

export const PlaceCoinHereButton = (props: PlaceCoinHereButtonProps) => {
  const { move, item, traded, closeDialog } = props
  return (
    <PlayMoveButton move={move} css={moveButtonCss} onPlay={closeDialog}>
      <Trans i18nKey="rule.coin.move.here" defaults="Place coin <0/> here">
        <MaterialComponent css={mini} type={MaterialType.Coin} itemId={item.id} />
      </Trans>
      {traded && (
        <span css={tradedCss}>
          +<MaterialComponent css={mini} type={MaterialType.Coin} itemId={traded.other} />=<MaterialComponent css={mini} type={MaterialType.Coin} itemId={traded.taken} />
        </span>
      )}
    </PlayMoveButton>
  )
}

export const mini = css`
  font-size: 0.5em;
  margin: 0 0.5em;
`

const tradedCss = css`
  display: inline-flex;
  align-items: center;
`

const isPouch = (space: PlayerBoardSpace) => space === PlayerBoardSpace.Pouch1 || space === PlayerBoardSpace.Pouch2

const getSpaceTitleKey = (space: PlayerBoardSpace) => {
  switch (space) {
    case PlayerBoardSpace.LaughingGoblin:
      return 'tavern.1'
    case PlayerBoardSpace.DancingDragon:
      return 'tavern.2'
    case PlayerBoardSpace.ShiningHorse:
      return 'tavern.3'
    default:
      return 'pouch.name'
  }
}
