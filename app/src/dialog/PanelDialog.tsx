import { css } from '@emotion/react'
import { RulesDialog } from '@gamepark/react-game'
import { FC, PropsWithChildren, useEffect, useRef, useState } from 'react'
import { Rect } from '../locator/TableLayout'
import { placeCss } from '../table/placeCss'
import { useTable } from '../table/useTable'
import { colors, slateCss } from '../theme/theme'

type PanelDialogProps = {
  /** In the coordinates of the table */
  rect: Rect
  close?: () => void
  className?: string
}

/** Where an element of the table is on the screen when the table is not zoomed */
const getUnzoomedRect = (element: HTMLElement) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  const content = element.closest('.react-transform-component')
  if (!content) return { left, top, width, height }
  const { a: zoom, e: x, f: y } = new DOMMatrix(getComputedStyle(content).transform)
  const origin = content.parentElement!.getBoundingClientRect()
  return { left: origin.left + (left - origin.left - x) / zoom, top: origin.top + (top - origin.top - y) / zoom, width: width / zoom, height: height / zoom }
}

/** The same dialog, on a part of the table only, and without a veil: the rest of the table can still be played */
export const PanelDialog: FC<PropsWithChildren<PanelDialogProps>> = ({ rect, close, className, children }) => {
  const { places } = useTable()
  const place = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number }>()
  // It stays where it was placed when the table is zoomed and moved: no window of the game ever zooms
  useEffect(() => {
    let frame = 0
    const follow = () => {
      const { left, top, width, height } = getUnzoomedRect(place.current!)
      setBox((box) => (box && Math.abs(box.left - left) + Math.abs(box.top - top) + Math.abs(box.width - width) + Math.abs(box.height - height) < 0.5 ? box : { left, top, width, height }))
      frame = requestAnimationFrame(follow)
    }
    follow()
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <>
      <div ref={place} css={[placeCss(rect), hiddenCss]} />
      {box && (
        <RulesDialog open close={close} backdropCss={noVeilCss} css={panelCss} style={{ ...box, fontSize: `${box.width / rect.width}px` }}>
          <div css={[contentCss, places.isPortrait && portraitCss]} className={className}>
            {children}
          </div>
        </RulesDialog>
      )}
    </>
  )
}

const portraitCss = css`
  --text: 0.8;
`

const hiddenCss = css`
  visibility: hidden;
  pointer-events: none;
`

const noVeilCss = css`
  background: none;
  pointer-events: none;
  /* Under the sheet of a card, the menu and the tutorial */
  z-index: 800;
`

const panelCss = css`
  ${slateCss};
  position: fixed;
  max-width: none;
  max-height: none;
  border-radius: 0.6em;
  clip-path: none;
  box-shadow:
    0 0.6em 2em #000c,
    inset 0 0 0 0.15em ${colors.playable}80;
  pointer-events: auto;
`

const contentCss = css`
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow-y: auto;
`
