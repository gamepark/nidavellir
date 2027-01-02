import { useEffect } from 'react'

/** The browser has zoomed the whole screen by another way: two fingers go on zooming it, or the player could not come back */
const isScreenZoomed = () => (window.visualViewport?.scale ?? 1) > 1.01

/**
 * Two fingers zoom the table (see GameTable), never the page: the browser would draw each piece again at the zoomed size, and an iPhone
 * runs out of memory and closes the page. It ignores the limits of the viewport.
 */
export const useNoNativeZoom = () => {
  useEffect(() => {
    const options = { passive: false, capture: true }
    const keepPage = (event: TouchEvent) => {
      if (event.touches.length > 1 && event.cancelable && !isScreenZoomed()) event.preventDefault()
    }
    window.addEventListener('touchstart', keepPage, options)
    window.addEventListener('touchmove', keepPage, options)
    return () => {
      window.removeEventListener('touchstart', keepPage, options)
      window.removeEventListener('touchmove', keepPage, options)
    }
  }, [])
}
