import { css } from '@emotion/react'
import { MouseEvent, PointerEvent, useRef } from 'react'
import { getShownPlayer, getWholeArmyButton, isArmyAsked, View } from '../locator/TableLayout'
import { useChangeView, useCloseArmy, useTable } from './useTable'

/** In pixels: less than that is a touch */
const minDistance = 24

/** On a vertical screen, the bars of the army also follow the finger: up to see more of it, down to come back. A touch still does what it says */
export const useArmySwipe = () => {
  const { context, places } = useTable()
  const changeView = useChangeView()
  const closeArmy = useCloseArmy()
  const hasSwiped = useRef(false)

  const swipe = (isUp: boolean) => {
    if (!isUp) return isArmyAsked(context) && closeArmy()
    if (places.getArmy(context).isFolded) changeView(View.MyArmy)
    else if (!isArmyAsked(context) || getWholeArmyButton(context)) changeView(View.WholeArmy + getShownPlayer(context))
  }

  const onPointerDown = ({ currentTarget, pointerId, clientX, clientY }: PointerEvent<HTMLElement>) => {
    hasSwiped.current = false
    const { top } = currentTarget.getBoundingClientRect()
    const stop = () => {
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', stop)
    }
    const end = (event: globalThis.PointerEvent) => {
      if (event.pointerId !== pointerId) return
      stop()
      const distance = event.clientY - clientY
      // When the table is zoomed, the finger moves it instead
      const hasMoved = Math.abs(currentTarget.getBoundingClientRect().top - top) > 2
      if (hasMoved || Math.abs(distance) < minDistance || Math.abs(event.clientX - clientX) > Math.abs(distance)) return
      hasSwiped.current = true
      swipe(distance < 0)
    }
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', stop)
  }

  /** The finger ends on a button: it was not a touch */
  const onClickCapture = (event: MouseEvent) => {
    if (!hasSwiped.current) return
    hasSwiped.current = false
    event.stopPropagation()
    event.preventDefault()
  }

  return places.isPortrait ? { onPointerDown, onClickCapture } : {}
}

/** The browser leaves the gesture to the bar */
export const swipeCss = css`
  touch-action: none;
`
