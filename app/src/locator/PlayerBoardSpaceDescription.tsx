import { css } from '@emotion/react'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { DropAreaDescription, MaterialContext } from '@gamepark/react-game'
import { isMoveItemType, Location, MaterialMove } from '@gamepark/rules-api'
import { signs } from '../material/signs'
import { PlayerBoardSpaceRules } from './rules/PlayerBoardSpaceRules'
import { getPlaces, getPouchPosition, getSelectedCoin } from './TableLayout'
import { colors } from '../theme/style'

export class PlayerBoardSpaceDescription extends DropAreaDescription {
  help = PlayerBoardSpaceRules

  /** A coin can be dropped anywhere on a sign, not only in its medallion */
  getLocationSize(location: Location, context: MaterialContext) {
    if (location.id > PlayerBoardSpace.ShiningHorse) {
      const { size } = getPouchPosition(location.id, context)
      return { width: size, height: size }
    }
    const { width, height } = getPlaces().getTavern(location.id, context).sign
    return { width, height }
  }

  /** A touch puts here the coin that is selected */
  canShortClick(move: MaterialMove, location: Location, context: MaterialContext) {
    return isMoveItemType(MaterialType.Coin)(move) && move.itemIndex === getSelectedCoin(context) && this.isMoveToLocation(move, location, context)
  }

  getExtraCss(location: Location) {
    return location.id > PlayerBoardSpace.ShiningHorse ? [pouchCss, noTouchHoverCss] : [signCss(signs[location.id as Tavern]), noTouchHoverCss]
  }

  /** Its picture is small, beside the title */
  getHelpImage() {
    return undefined
  }
}

/** The shine of the framework, and what lights up under the mouse, keep the outline of the sign instead of the rectangle around it */
const signCss = (image: string) => css`
  mask: url(${image}) center / 100% 100% no-repeat;
`

/** On a touch screen the hover stays after the touch, then goes out all at once */
const noTouchHoverCss = css`
  @media (hover: none) {
    &&:hover {
      background-color: transparent;
    }
  }
`

const pouchCss = css`
  border-radius: 50%;
  background-image: linear-gradient(#0008, #0008);
  box-shadow:
    inset 0 0.3em 0.9em ${colors.shadow},
    0 0 0 0.2em #7b8590;
`
