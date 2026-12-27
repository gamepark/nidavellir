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
import { getColumnRect, getNeededView, getShownPlayer, hasJustChosen, View } from '../locator/TableLayout'
import { placeCss } from './placeCss'
import { RunePlate } from './RunePlate'
import { useTable } from './useTable'

/** A card goes in a class, or follows it: a plate hangs from the top of each column you can choose */
export const PlaceCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const choose = useChoose()
  const moves = useLegalMoves<MaterialMove>()
  if (player === undefined || getNeededView(context) !== View.Class || getShownPlayer(context) !== player || places.getArmy(context).isFolded || hasJustChosen(context)) return null
  const getMove = (type: DwarfType) =>
    moves.find((move) => (isMoveItemType(MaterialType.Card)(move) && move.location.id === type) || (isCreateItemType(MaterialType.ClassToken)(move) && move.item.id === type))
  // Large enough for a finger, on a phone
  const width = places.isPortrait ? 7 : 6.6
  const height = (width * 60) / 56
  const { header } = places.getArmy(context)
  const label = t(rules.game.rule?.id === RuleId.Olrun ? 'class.follow' : 'class.place')
  return (
    <>
      {dwarfTypes.map((type) => {
        const move = getMove(type)
        if (!move) return null
        const column = getColumnRect(type, context)
        return (
          <div key={type} css={[placeCss({ x: column.x + (column.width - width) / 2, y: column.y + header - 0.3, width, height }), frontCss]}>
            <ItemMenuButton x={0} y={0} css={plateCss} aria-label={`${label} : ${t(`class.${type}`)}`} onClick={() => choose(move)}>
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

const plateCss = css`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  filter: drop-shadow(0 0.4em 0.5em #000c);

  &:hover,
  &:focus-visible {
    filter: brightness(1.35) drop-shadow(0 0 0.8em #ffd15cc0);
  }

  > svg {
    width: 100%;
    height: 100%;
  }
`
