import { css } from '@emotion/react'
import { Rect } from '../locator/TableLayout'

/** The header covers the top of the table, on every screen */
export const tableTop = 7

/** Places an element of the table, in the coordinates of the locators */
export const placeCss = ({ x, y, width, height }: Rect) => css`
  position: absolute;
  left: ${x}em;
  top: ${y - tableTop}em;
  width: ${width}em;
  height: ${height}em;
`
