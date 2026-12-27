import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { isMoveItemType } from '@gamepark/rules-api'
import { Trans, useTranslation } from 'react-i18next'
import { getOpenView, isCampOpen, View } from '../locator/TableLayout'
import { useChangeView, useTable } from '../table/useTable'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { ThemeButton, useLegalMoves, usePlayerId, usePlayerName, useRules } from '@gamepark/react-game'

export const ElvalandTurnHeader = () => {
  const rules = useRules<NidavellirRules>()!
  const tavern = rules.remind(Memory.Tavern)
  const player = rules.getActivePlayer()
  const { t } = useTranslation()
  const name = usePlayerName(player)
  const playerId = usePlayerId()
  const me = playerId === player
  const { context } = useTable()
  const changeView = useChangeView()
  // Frigg puts a card of the tavern under the deck
  const canReplace = useLegalMoves((move) => isMoveItemType(MaterialType.Card)(move) && [LocationType.Age1Deck, LocationType.Age2Deck].includes(move.location.type!)).length > 0

  if (me) {
    if (getOpenView(context) === View.Frigg) {
      return (
        <Trans i18nKey="header.frigg.replace">
          <ThemeButton onClick={() => changeView(player!)} />
        </Trans>
      )
    }
    const choice = t(isCampOpen(context) ? 'header.choose-card.camp.me' : 'header.choose-card.me', { tavern: t(`tavern.${tavern}`) })
    if (!canReplace) return <>{choice}</>
    return (
      <>
        {choice} <ThemeButton onClick={() => changeView(View.Frigg)}>{t('header.frigg.use')}</ThemeButton>
      </>
    )
  }
  return <>{t('header.choose-card', { tavern: t(`tavern.${tavern}`), player: name })}</>
}
