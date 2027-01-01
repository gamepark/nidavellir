import { fitTableHeight } from '@gamepark/react-game'
import { landscapeHeights, landscapeWidth } from './landscapePlaces'

/**
 * The height of the horizontal table, for the shape of the window: the framework only gives the one of a vertical screen.
 * The root element gives the size of the page, which neither the native zoom nor the keyboard changes.
 * On a vertical screen, it is the one the table will have once the screen is turned.
 */
const readHeight = () => {
  const { clientWidth, clientHeight } = document.documentElement
  if (!clientWidth || !clientHeight) return landscapeHeights.min
  return fitTableHeight({ orientation: 'portrait', ratio: Math.max(clientWidth, clientHeight) / Math.min(clientWidth, clientHeight) }, landscapeWidth, landscapeHeights)
}

/** Kept until the window changes: it is read many times for each render */
let height: number | undefined

export const getLandscapeHeight = () => (height ??= readHeight())

const listeners = new Set<() => void>()
const update = () => {
  const next = readHeight()
  if (next === height) return
  height = next
  listeners.forEach((listener) => listener())
}

/** Once the window stops changing: the table is made again for a new height */
const settleTime = 250
let timeout: number | undefined
const updateOnceSettled = () => {
  window.clearTimeout(timeout)
  timeout = window.setTimeout(update, settleTime)
}

export const listenToLandscapeHeight = (listener: () => void) => {
  if (!listeners.size) window.addEventListener('resize', updateOnceSettled)
  listeners.add(listener)
  // The window may have changed since the last render
  height = readHeight()
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    window.clearTimeout(timeout)
    window.removeEventListener('resize', updateOnceSettled)
  }
}
