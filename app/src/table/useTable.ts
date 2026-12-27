import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { usePlay, usePlayerId, useRules, useScreen } from '@gamepark/react-game'
import { MaterialMoveBuilder } from '@gamepark/rules-api'
import { getPlaces, View } from '../locator/TableLayout'

/** What the elements around the pieces need: the game, and the places for the screen as it is held now */
export const useTable = () => {
  // The places are read from the screen: a new screen renders again
  useScreen()
  const context = { rules: useRules<NidavellirRules>()!, player: usePlayerId<PlayerId>() }
  return { ...context, context, places: getPlaces() }
}

export const useChangeView = () => {
  const play = usePlay()
  return (view: View | PlayerId) => play(MaterialMoveBuilder.changeView(view), { transient: true })
}
