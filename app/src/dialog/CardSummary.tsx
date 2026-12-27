import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { FC, PropsWithChildren } from 'react'
import { useCardTexts } from '../material/useCardTexts'
import { CardLink } from './CardLink'
import { CardText } from './CardText'
import { textCss } from './dialogCss'

/** What the card you have just touched does. Its name opens its sheet */
export const CardSummary: FC<PropsWithChildren<{ card?: Card; className?: string }>> = ({ card, className, children }) => {
  const { getText } = useCardTexts()
  return (
    <p css={[textCss, summaryCss]} className={className}>
      {card === undefined ? (
        children
      ) : (
        <>
          <CardLink card={card} />
          {' – '}
          <CardText card={card}>{getText(card)}</CardText>
        </>
      )}
    </p>
  )
}

/** Two lines, whatever the card: the button below does not move */
const summaryCss = css`
  min-height: 2.7em;
  max-width: 44em;
  margin: 0 auto;
  text-align: center;
`
