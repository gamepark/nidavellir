import { css } from '@emotion/react'
import { LocationDescription, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import { signs } from '../material/signs'
import { PlayerBoardSpaceRules } from './rules/PlayerBoardSpaceRules'
import { getPlaces } from './TableLayout'
import { colors } from '../theme/style'

export class TavernLocatorDescription extends LocationDescription {
  getLocationSize(location: Location, context: MaterialContext) {
    if (!location.id) return { width: 146, height: 48 }
    const { width, height } = getPlaces().getTavern(location.id, context).sign
    return { width, height }
  }

  borderRadius = 0.5

  images = signs

  /** Its picture is small, beside the title */
  getHelpImage() {
    return undefined
  }

  getExtraCss(location: Location, context: MaterialContext) {
    if (!location.id) return
    return css`
      background-size: contain;
      background-position: center;
      background-repeat: no-repeat;
      filter: drop-shadow(0 0.4em 0.4em ${colors.shadow});
      opacity: ${getPlaces().getTavern(location.id, context).isBehind ? 0.85 : 1};
    `
  }

  help = PlayerBoardSpaceRules
}
