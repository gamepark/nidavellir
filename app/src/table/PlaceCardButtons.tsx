import { css } from '@emotion/react'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { ItemMenuButton, useLegalMoves } from '@gamepark/react-game'
import { isCreateItemType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useChoose } from '../dialog/ChoiceButton'
import { getColumnRect, isChoosingColumn, plate } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { runeButtonCss } from './runeButtonCss'
import { RunePlate } from './RunePlate'
import { useTable } from './useTable'

/** A card goes in a class, or follows it: a plate points to each column you can choose */
export const PlaceCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const choose = useChoose()
  const moves = useLegalMoves<MaterialMove>()
  if (player === undefined || !isChoosingColumn(context) || places.getArmy(context).isFolded) return null
  const getMove = (type: DwarfType) =>
    moves.find((move) => (isMoveItemType(MaterialType.Card)(move) && move.location.id === type) || (isCreateItemType(MaterialType.ClassToken)(move) && move.item.id === type))
  // Large enough for a finger, on a phone
  const width = places.isPortrait ? plate.portrait : plate.landscape
  const height = width * plate.ratio
  const label = t(rules.game.rule?.id === RuleId.Olrun ? 'class.follow' : 'class.place')
  return (
    <>
      {dwarfTypes.map((type) => {
        const move = getMove(type)
        if (!move) return null
        const column = getColumnRect(type, context)
        return (
          <div key={type} css={[placeCss({ x: column.x + (column.width - width) / 2, y: column.y - height + 0.4, width, height }), frontCss]}>
            <ItemMenuButton x={0} y={0} css={runeButtonCss} aria-label={`${label} : ${t(`class.${type}`)}`} onClick={() => choose(move)}>
              <RunePlate />
            </ItemMenuButton>
          </div>
        )
      })}
    </>
  )
}

const frontCss = css`
  transform: translateZ(12em);
`
