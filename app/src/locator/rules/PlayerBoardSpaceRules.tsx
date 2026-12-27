import { css } from '@emotion/react'
import { Coins } from '@gamepark/nidavellir/coins/Coins'
import { Coin } from '@gamepark/nidavellir/material/Coin'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { LocationHelpProps, MaterialComponent, MaterialHelpProps, PlayMoveButton, useLegalMoves, useRules } from '@gamepark/react-game'
import { isMoveItemType, MoveItem } from '@gamepark/rules-api'
import { FC } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { HelpActions } from '../../material/rules/HelpActions'
import { FullRule, HelpTitle } from '../../material/rules/HelpParts'
import { moveButtonCss } from '../../theme/moveButtonCss'

export const PlayerBoardSpaceRules: FC<LocationHelpProps> = (props) => {
  const { location } = props
  const { t } = useTranslation()
  const isTavern = location.id !== PlayerBoardSpace.Pouch1 && location.id !== PlayerBoardSpace.Pouch2
  return (
    <>
      <HelpTitle>{t(getSpaceTitleKey(location.id))}</HelpTitle>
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

  return (
    <HelpActions>
      {placeCoins
        .map((move) => ({ move, item: rules.material(move.itemType).getItem<Coin>(move.itemIndex) }))
        .sort((a, b) => Coins[a.item.id].value - Coins[b.item.id].value)
        .map(({ move, item }) => (
          <PlaceCoinHereButton key={JSON.stringify(move)} move={move} itemType={move.itemType} itemIndex={move.itemIndex} item={item} {...props} />
        ))}
    </HelpActions>
  )
}

type PlaceCoinHereButtonProps = {
  move: MoveItem
} & MaterialHelpProps

export const PlaceCoinHereButton = (props: PlaceCoinHereButtonProps) => {
  const { move, item, closeDialog } = props
  return (
    <PlayMoveButton move={move} css={moveButtonCss} onPlay={closeDialog}>
      <Trans i18nKey="rule.coin.move.here" defaults="Place coin <0/> here">
        <MaterialComponent css={mini} type={MaterialType.Coin} itemId={item.id} />
      </Trans>
    </PlayMoveButton>
  )
}

export const mini = css`
  font-size: 0.5em;
  margin: 0 0.5em;
`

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
