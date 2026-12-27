/** The width of a card under the mouse, wherever it is: on the table and in the dialogs. In em: 1% of the height of the screen */
export const readableWidth = 30

/** The place of the center that keeps the whole length between two edges */
export const keepInside = (center: number, length: number, min: number, max: number) => {
  // Without enough room, both sides go over the edges alike
  if (length > max - min) return (min + max) / 2
  return Math.min(Math.max(center, min + length / 2), max - length / 2)
}
