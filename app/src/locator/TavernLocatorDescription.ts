import { css } from '@emotion/react'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { LocationDescription, MaterialContext } from '@gamepark/react-game'
import { Location } from '@gamepark/rules-api'
import Images from '../images/Images'
import { PlayerBoardSpaceRules } from './rules/PlayerBoardSpaceRules'
import { getPlaces } from './TableLayout'

export class TavernLocatorDescription extends LocationDescription {
  getLocationSize(location: Location, context: MaterialContext) {
    if (!location.id) return { width: 146, height: 48 }
    const { width, height } = getPlaces().getTavern(location.id, context).sign
    return { width, height }
  }

  borderRadius = 0.5

  images = {
    [Tavern.LaughingGoblin]: Images.LaughingGoblin,
    [Tavern.DancingDragon]: Images.DancingDragon,
    [Tavern.ShiningHorse]: Images.ShiningHorse
  }

  getExtraCss(location: Location, context: MaterialContext) {
    if (!location.id) return
    return css`
      background-size: contain;
      background-position: center;
      background-repeat: no-repeat;
      filter: drop-shadow(0 0.4em 0.4em #000a);
      opacity: ${getPlaces().getTavern(location.id, context).isBehind ? 0.65 : 1};
    `
  }

  help = PlayerBoardSpaceRules
}
