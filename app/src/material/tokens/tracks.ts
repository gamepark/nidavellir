import { Card, Cards } from '@gamepark/nidavellir/cards/Cards'
import { MythologyDescription } from '@gamepark/nidavellir/cards/MythologyCards'

/** Where the notches of the Valkyries are printed, from the top of the card (1 is its height) */
const long = [0.255, 0.415, 0.58, 0.735, 0.9]
const short = [0.3, 0.485, 0.67, 0.86]

export const getNotch = (card: Card, step: number) => {
  const { track = [] } = Cards[card] as MythologyDescription
  return { value: track[step] ?? 0, y: (track.length > 4 ? long : short)[step] ?? 0.3 }
}
