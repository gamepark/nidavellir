import { css } from '@emotion/react'
import { Card, isAnyClassCard, isHero } from '@gamepark/nidavellir/cards/Cards'
import { getEnumValues } from '@gamepark/rules-api'
import { orderBy } from 'es-toolkit'
import { FC, Fragment, ReactNode } from 'react'
import { getCardFamily, useCardTexts } from '../material/useCardTexts'
import { CardLink } from './CardLink'

/** The cards that have a name of their own */
const namedCards = getEnumValues(Card).filter((card) => isHero(card) || isAnyClassCard(card) || (getCardFamily(card) && getCardFamily(card) !== 'mercenary'))

const isLetter = (char = '') => /[\p{L}\p{N}]/u.test(char)

type CardTextProps = {
  /** A translation. The words between <0> and </0> are in bold */
  children: string
  /** The card this text is about: it is already in sight */
  card?: Card
}

/** A text of the rules: the name of any other card opens its sheet, in every language */
export const CardText: FC<CardTextProps> = ({ children, card }) => {
  const { getName } = useCardTexts()
  // The longest first: the double of Olwyn is not Olwyn
  const names = orderBy(namedCards.map((card) => ({ card, name: getName(card) })), [({ name }) => name.length], ['desc'])
  return (
    <>
      {children.split(/<\/?0>/).map((part, index) => {
        const linked = linkCards(part, names, card)
        return <Fragment key={index}>{index % 2 ? <strong>{linked}</strong> : linked}</Fragment>
      })}
    </>
  )
}

type NamedCard = { card: Card; name: string }

const linkCards = (text: string, names: NamedCard[], self?: Card): ReactNode[] => {
  const nodes: ReactNode[] = []
  let start = 0
  for (let index = 0; index < text.length; index++) {
    if (isLetter(text[index - 1])) continue
    const found = names.find(({ name }) => text.startsWith(name, index) && !isLetter(text[index + name.length]))
    if (!found) continue
    if (found.card !== self) {
      const end = index + found.name.length
      // A comma must not start the next line on its own
      const [punctuation] = /^[.,;:!?)]*/.exec(text.slice(end))!
      nodes.push(
        text.slice(start, index),
        <span key={index} css={noWrapCss}>
          <CardLink card={found.card} />
          {punctuation}
        </span>
      )
      start = end + punctuation.length
    }
    index += found.name.length - 1
  }
  return [...nodes, text.slice(start)]
}

const noWrapCss = css`
  white-space: nowrap;
`
