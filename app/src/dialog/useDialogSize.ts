import { useTable } from '../table/useTable'
import { useEffect, useReducer } from 'react'

/** The room for the content of a dialog of the framework, in its own em, and what a text of 1em is there */
export const useDialogSize = () => {
  const { places } = useTable()
  const { isPortrait } = places
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  useEffect(() => {
    window.addEventListener('resize', refresh)
    return () => window.removeEventListener('resize', refresh)
  }, [])
  const { innerWidth, innerHeight } = window
  const em = isPortrait ? Math.min(innerHeight / 100, innerWidth * 0.018) : innerHeight / 100
  const part = isPortrait ? 0.94 : 0.9
  // The margins of the dialog are out of it
  return { isPortrait, width: (innerWidth * part) / em - (isPortrait ? 3.2 : 6), height: (innerHeight * part) / em, text: Math.max(1, 12 / (2.4 * em)) }
}
