import { css } from '@emotion/react'
import { colors } from './style'

/**
 * What you can play is ringed with gold, a sharp and still line.
 * @param width of the ring, in em of a piece that its locator enlarges
 */
export const goldCss = (width: number) => css`
  outline: ${width}em solid ${colors.playable};
`
