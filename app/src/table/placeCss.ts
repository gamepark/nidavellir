import { css } from '@emotion/react'
import { layoutTransition } from '@gamepark/react-game'
import { getPlaces, Rect } from '../locator/TableLayout'

/** The header covers the top of the table, on every screen */
export const tableTop = 7

/** Places an element of the table, in the coordinates of the locators */
export const placeCss = ({ x, y, width, height }: Rect) => css`
  position: absolute;
  left: ${x}em;
  top: ${y - tableTop}em;
  width: ${width}em;
  height: ${height}em;
  transform: translate(0);
  /* With the pieces that lie on it: the framework gives them the same time */
  transition: ${layoutTransition(['left', 'top', 'width', 'height', 'opacity'])};
`

/** All that is under the header, even on a screen longer than the table: there is a gap between the header and the table */
export const getWholeScreen = (): Rect => {
  const { xMin, xMax, yMin, yMax } = getPlaces().table
  return { x: xMin - 60, y: yMin - tableTop, width: xMax - xMin + 120, height: yMax - yMin + tableTop + 60 }
}
