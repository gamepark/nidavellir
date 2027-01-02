import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { getGameView, usePlay, usePlayerId, useRules, useScreen } from '@gamepark/react-game'
import { MaterialMoveBuilder } from '@gamepark/rules-api'
import { useSyncExternalStore } from 'react'
import { getLandscapeHeight, listenToLandscapeHeight } from '../locator/landscapeHeight'
import { getMe, getNeededView, getPlaces, getShownPlayer, isWholeArmy, View } from '../locator/TableLayout'

/** What the elements around the pieces need: the game, and the places for the screen as it is held now */
export const useTable = () => {
  // The places are read from the screen: a new screen renders again
  useScreen()
  useSyncExternalStore(listenToLandscapeHeight, getLandscapeHeight)
  const context = { rules: useRules<NidavellirRules>()!, player: usePlayerId<PlayerId>() }
  return { ...context, context, places: getPlaces() }
}

export const useChangeView = () => {
  const play = usePlay()
  const { rules, context } = useTable()
  // Your own army is what the game shows: from there, the table follows the game again
  return (view: View | PlayerId) => play(MaterialMoveBuilder.changeView(view === getMe(context) ? getGameView<number>(rules)! : view), { transient: true })
}

/** What the game asks for would open again by itself: it gives way to your army. The rest gives way to the table */
export const useCloseView = () => {
  const { context } = useTable()
  const changeView = useChangeView()
  return () => changeView(getNeededView(context) === undefined ? getMe(context) : View.MyArmy)
}

/** From the army of someone else, or a whole one, back to yours: what the game asks for does not open. From yours, the table follows the game again */
export const useCloseArmy = () => {
  const { context } = useTable()
  const changeView = useChangeView()
  const closeView = useCloseView()
  const me = getMe(context)
  return () => (isWholeArmy(context) || getShownPlayer(context) !== me ? closeView() : changeView(me))
}

/** Closes the window someone opened to look at something, or the sheet of a piece */
export const useCloseModal = () => {
  const play = usePlay()
  const { rules } = useTable()
  return () => rules.game.helpDisplay && play(MaterialMoveBuilder.displayHelp(undefined), { transient: true })
}
