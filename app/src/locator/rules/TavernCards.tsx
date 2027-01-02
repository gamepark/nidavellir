import { css } from '@emotion/react'
import { CardId } from '@gamepark/nidavellir/cards/Cards'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { FC } from 'react'
import { CardFace } from '../../dialog/CardFace'
import { useTable } from '../../table/useTable'

/** The cards left in a tavern, in the same order as on the table: a click opens their sheet */
export const TavernCards: FC<{ tavern: Tavern }> = ({ tavern }) => {
  const { rules, places } = useTable()
  const cards = rules
    .material(MaterialType.Card)
    .location(LocationType.Tavern)
    .locationId(tavern)
    .sort((item) => item.location.x!)
    .getItems<CardId>()
    .filter((item) => item.id?.front !== undefined)
  if (!cards.length) return null
  // On a phone, as large as the width allows: on two lines with five cards
  const width = places.isPortrait ? (cards.length === 4 ? 21.5 : 28) : 14
  return (
    <div css={[cardsCss, places.isPortrait && portraitCss]}>
      {cards.map((item) => (
        <CardFace key={item.id.front} card={item.id.front!} width={width} />
      ))}
    </div>
  )
}

/** The texts of a sheet are 2.4 times larger than its pictures. On a screen less wide, smaller: five cards hold on one line */
const cardsCss = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.4em;
  margin: 1.6em 0;
  font-size: min(1em / 2.4, 0.7vw);
`

/** In hundredths of the width of the screen */
const portraitCss = css`
  gap: 2em;
  margin: 2em 0;
  font-size: 1vw;
`
