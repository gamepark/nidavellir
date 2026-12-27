import { PointerEvent, useEffect, useRef } from 'react'

/** In milliseconds and in pixels: the same as the pieces of the table */
const threshold = 600
const maxMovement = 5

/** A long press on a card of a dialog, that is not a piece of the table: the framework only listens to those */
export const useLongPress = (onLongPress: () => void) => {
  const press = useRef<{ x: number; y: number; timeout: ReturnType<typeof setTimeout> }>(undefined)
  const isLong = useRef(false)
  const cancel = () => clearTimeout(press.current?.timeout)
  useEffect(() => () => clearTimeout(press.current?.timeout), [])
  return {
    onPointerDown: ({ button, clientX, clientY }: PointerEvent) => {
      cancel()
      isLong.current = false
      if (button) return
      const timeout = setTimeout(() => {
        isLong.current = true
        onLongPress()
      }, threshold)
      press.current = { x: clientX, y: clientY, timeout }
    },
    onPointerMove: ({ clientX, clientY }: PointerEvent) => {
      if (press.current && Math.hypot(clientX - press.current.x, clientY - press.current.y) > maxMovement) cancel()
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    /** Whether the click that comes now is the end of a long press */
    isLongPress: () => isLong.current
  }
}
