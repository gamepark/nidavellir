import { cardRatio } from './places'

/** The largest cards that all fit in a rectangle */
export const fitCards = (count: number, width: number, height: number, max: number, gap = 1.4) => {
  let best = { width: 0, perLine: 1 }
  for (let perLine = 1; perLine <= count; perLine++) {
    const lines = Math.ceil(count / perLine)
    const cardWidth = Math.min(max, (width - (perLine - 1) * gap) / perLine, ((height - (lines - 1) * gap) / lines) / cardRatio)
    if (cardWidth > best.width) best = { width: cardWidth, perLine }
  }
  return best
}
