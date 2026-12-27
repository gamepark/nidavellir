import { useTranslation } from 'react-i18next'
import Images from '../../images/Images'
import { MoveItem } from '@gamepark/rules-api'
import { MaterialHelpProps, PlayMoveButton } from '@gamepark/react-game'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { moveButtonCss, moveButtonIconCss } from '../../theme/moveButtonCss'

type PlaceCoinButtonProps = {
  move: MoveItem
} & MaterialHelpProps

export const PlaceCoinButton = (props: PlaceCoinButtonProps) => {
  const { t } = useTranslation()
  const { move, closeDialog } = props
  const icon = getSpaceIcon(move)
  return (
    <PlayMoveButton move={move} css={moveButtonCss} onPlay={closeDialog}>
      {!!icon && <div css={moveButtonIconCss(icon)} />}
      {t(getToColumnText(move))}
    </PlayMoveButton>
  )
}

const getToColumnText = (move: MoveItem) => {
  if (move.location.type === LocationType.Hand) {
    return 'rule.coin.moves.hand'
  }

  switch (move.location.id) {
    case Tavern.LaughingGoblin:
      return 'rule.coin.moves.laughing-goblin'
    case Tavern.DancingDragon:
      return 'rule.coin.moves.dancing-dragon'
    case Tavern.ShiningHorse:
      return 'rule.coin.moves.shining-horde'
    case PlayerBoardSpace.Pouch1:
      return 'rule.coin.moves.pouch1'
    case PlayerBoardSpace.Pouch2:
    default:
      return 'rule.coin.moves.pouch2'
  }
}

const getSpaceIcon = (move: MoveItem) => {
  if (move.location.type === LocationType.Hand) return

  switch (move.location.id) {
    case PlayerBoardSpace.LaughingGoblin:
      return Images.LaughingGoblinIcon
    case PlayerBoardSpace.DancingDragon:
      return Images.DancingDragonIcon
    case PlayerBoardSpace.ShiningHorse:
      return Images.ShiningHorseIcon
    case PlayerBoardSpace.Pouch1:
    case PlayerBoardSpace.Pouch2:
    default:
      return Images.PouchIcon
  }
}
