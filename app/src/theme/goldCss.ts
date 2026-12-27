import { css } from '@emotion/react'

/**
 * What you can play is ringed with gold, a sharp and still line.
 * @param width of the ring, in em of a piece that its locator enlarges
 */
export const goldCss = (width: number) => css`
  outline: ${width}em solid #f0b532;
`
