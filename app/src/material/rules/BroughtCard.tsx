import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { FC } from 'react'
import { CardFace } from '../../dialog/CardFace'

/** The cards that only come with another one */
const brought: Partial<Record<Card, Card>> = {
  [Card.Hreasvelg]: Card.Gullinbursti,
  [Card.Olwyn]: Card.OlwynDouble
}

/** In the sheet of a card, the one it brings, smaller: a click opens its own sheet */
export const BroughtCard: FC<{ by: Card }> = ({ by }) => {
  const card = brought[by]
  if (card === undefined) return null
  return (
    <div css={broughtCss}>
      <CardFace card={card} width={13} />
    </div>
  )
}

/** The texts of a sheet are 2.4 times larger than its pictures */
const broughtCss = css`
  margin: 2em 0;
  font-size: calc(1em / 2.4);
`
