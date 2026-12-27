import { Card } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { usePlayerName } from '@gamepark/react-game'
import { FC } from 'react'
import { Trans } from 'react-i18next'
import { CardLink } from '../dialog/CardLink'
import { getDiscardSource } from '../dialog/sources'
import { useTable } from '../table/useTable'

/** The card whose effect is being played: its name opens its sheet */
const cards: Partial<Record<RuleId, Card>> = {
  [RuleId.PickCamp]: Card.Holda,
  [RuleId.Vidofnir]: Card.Vidofnir,
  [RuleId.Khrad]: Card.Khrad,
  [RuleId.Hofud]: Card.Hofud,
  [RuleId.HofudDiscard]: Card.Hofud,
  [RuleId.Brisingamens]: Card.Brisingamens,
  [RuleId.Loki]: Card.Loki,
  [RuleId.Freya]: Card.Freya,
  [RuleId.Frigg]: Card.Frigg,
  [RuleId.Odin]: Card.Odin,
  [RuleId.Skymir]: Card.Skymir,
  [RuleId.Hrungnir]: Card.Hrungnir,
  [RuleId.Olrun]: Card.Olrun
}

/** What the player of an expansion card has to do, for them and for the others */
export const ExpansionHeader: FC = () => {
  const { rules, player, context } = useTable()
  const rule: RuleId = rules.game.rule!.id
  const active = rules.getActivePlayer()
  const name = usePlayerName(active)
  const isMe = player !== undefined && rules.isTurnToPlay(player)
  const getCard = () => {
    if (rule === RuleId.PlaceSpecialCard) return rules.remind<Card>(Memory.SpecialCard)
    // Two cards let take something back from the discard pile
    if (rule === RuleId.PickDiscard) return getDiscardSource({ ...context, player: active })
    return cards[rule]
  }
  const card = getCard()
  const key = `header.${RuleId[rule]}`
  return <Trans i18nKey={isMe ? `${key}.me` : key} values={{ player: name }} components={[card === undefined ? <></> : <CardLink key={0} card={card} />]} />
}
