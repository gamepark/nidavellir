import { useTranslation } from 'react-i18next'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import Images from '../../images/Images'
import { MoveItem } from '@gamepark/rules-api'
import { MaterialHelpProps, PlayMoveButton } from '@gamepark/react-game'
import { moveButtonCss, moveButtonIconCss } from '../../theme/moveButtonCss'

type ColumnButtonProps = {
  move: MoveItem
  /** There is no choice of column: the button takes the card */
  only?: boolean
} & MaterialHelpProps

export const ColumnButton = (props: ColumnButtonProps) => {
  const { t } = useTranslation()
  const { move, only, closeDialog } = props
  const icon = getDwarfIcon(move)
  return (
    <PlayMoveButton move={move} css={moveButtonCss} onPlay={closeDialog}>
      <div css={moveButtonIconCss(icon)} />
      {t(only ? 'tavern.card.take' : getToColumnText(move))}
    </PlayMoveButton>
  )
}

const getToColumnText = (move: MoveItem) => {
  switch (move.location.id) {
    case DwarfType.Blacksmith:
      return 'rule.card.moves.blacksmith'
    case DwarfType.Hunter:
      return 'rule.card.moves.hunter'
    case DwarfType.Explorer:
      return 'rule.card.moves.explorer'
    case DwarfType.Miner:
      return 'rule.card.moves.miner'
    case DwarfType.Warrior:
      return 'rule.card.moves.warrior'
    default:
      return 'rule.card.moves.command-zone'
  }
}

const getDwarfIcon = (move: MoveItem) => {
  switch (move.location.id) {
    case DwarfType.Blacksmith:
      return Images.BlacksmithIcon
    case DwarfType.Hunter:
      return Images.HunterIcon
    case DwarfType.Explorer:
      return Images.ExplorerIcon
    case DwarfType.Miner:
      return Images.MinerIcon
    case DwarfType.Warrior:
      return Images.WarriorIcon
    default:
      return Images.CommandIcon
  }
}
