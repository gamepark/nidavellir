import { css } from '@emotion/react'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { useLegalMoves } from '@gamepark/react-game'
import { isCreateItemType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useChoose } from '../dialog/ChoiceButton'
import { getColumnRect, getNeededView, getPennantHeight, getShownPlayer, hasJustChosen, View } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { narrowTakeButtonCss, takeButtonCss } from './takeButtonCss'
import { useTable } from './useTable'

const height = 4.8

/** A card goes in a class, or follows it: a button at the bottom of each column you can choose */
export const PlaceCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const choose = useChoose()
  const moves = useLegalMoves<MaterialMove>()
  if (player === undefined || getNeededView(context) !== View.Class || getShownPlayer(context) !== player || places.getArmy(context).isFolded || hasJustChosen(context)) return null
  const army = new Army(rules.game, player)
  const getMove = (type: DwarfType) =>
    moves.find((move) => (isMoveItemType(MaterialType.Card)(move) && move.location.id === type) || (isCreateItemType(MaterialType.ClassToken)(move) && move.item.id === type))
  const label = t(rules.game.rule?.id === RuleId.Olrun ? 'class.follow' : 'class.place')
  return (
    <>
      {dwarfTypes.map((type) => {
        const move = getMove(type)
        if (!move) return null
        const column = getColumnRect(type, context)
        const bottom = Math.min(getPennantHeight(type, army.countGradesOfType(type, true), context) + height / 2, column.height - 1)
        return (
          <button
            key={type}
            css={[placeCss({ ...column, y: column.y + bottom - height, height }), takeButtonCss, places.isPortrait && narrowTakeButtonCss, frontCss]}
            aria-label={`${label} : ${t(`class.${type}`)}`}
            onClick={() => choose(move)}
          >
            <span>{label}</span>
          </button>
        )
      })}
    </>
  )
}

const frontCss = css`
  transform: translateZ(12em);
`
