import { css } from '@emotion/react'
import { Card } from '@gamepark/nidavellir/cards/Cards'
import { FC } from 'react'
import { useCardTexts } from '../material/useCardTexts'
import { useOpenCard } from './CardPages'
import { colors } from '../theme/style'

/** The name of a card in a sentence: a click opens its sheet */
export const CardLink: FC<{ card: Card }> = ({ card }) => {
  const { getName } = useCardTexts()
  const openCard = useOpenCard()
  return (
    <button css={linkCss} onClick={() => openCard(card)}>
      {getName(card)}
    </button>
  )
}

const linkCss = css`
  && {
    display: inline;
    min-height: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
    color: ${colors.gold};
    font: inherit;
    font-weight: bold;
    text-decoration: underline;
    text-decoration-thickness: 0.07em;
    text-underline-offset: 0.18em;
    cursor: pointer;
    position: relative;

    /* For a finger, larger than the word */
    &::after {
      content: '';
      position: absolute;
      inset: -12px -6px;
    }

    &:hover,
    &:focus-visible {
      background: none;
      color: #ffe6a8;
    }
  }
`
