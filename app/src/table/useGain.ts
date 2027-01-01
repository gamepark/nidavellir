import { useEffect, useState } from 'react'

/** In milliseconds: a card can bring points in several moves, a single gain is shown for all of them */
const settleTime = 500

/** What has just been added to a value. The id changes each time, for the animation to start again */
export const useGain = (value: number) => {
  const [settled, setSettled] = useState({ value, gain: 0, id: 0 })
  useEffect(() => {
    if (value === settled.value) return
    const timeout = setTimeout(() => setSettled(({ value: before, id }) => ({ value, gain: value - before, id: id + 1 })), settleTime)
    return () => clearTimeout(timeout)
  }, [value, settled.value])
  return settled
}
