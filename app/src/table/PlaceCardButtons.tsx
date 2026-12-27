import { css } from '@emotion/react'
import { dwarfTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { ItemMenuButton, useLegalMoves } from '@gamepark/react-game'
import { isCreateItemType, isMoveItemType, MaterialMove } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useChoose } from '../dialog/ChoiceButton'
import { getColumnRect, getNeededView, getPennantHeight, getShownPlayer, hasJustChosen, View } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { colors } from '../theme/theme'
import { HandIcon } from './HandIcon'
import { placeCss } from './placeCss'
import { useTable } from './useTable'


/** A card goes in a class, or follows it: a small medallion on the point of each column you can choose */
export const PlaceCardButtons: FC = () => {
  const { t } = useTranslation()
  const { rules, player, context, places } = useTable()
  const choose = useChoose()
  const moves = useLegalMoves<MaterialMove>()
  if (player === undefined || getNeededView(context) !== View.Class || getShownPlayer(context) !== player || places.getArmy(context).isFolded || hasJustChosen(context)) return null
  const army = new Army(rules.game, player)
  const getMove = (type: DwarfType) =>
    moves.find((move) => (isMoveItemType(MaterialType.Card)(move) && move.location.id === type) || (isCreateItemType(MaterialType.ClassToken)(move) && move.item.id === type))
  // Large enough for a finger, on a phone
  const size = places.isPortrait ? 7 : 5.6
  const label = t(rules.game.rule?.id === RuleId.Olrun ? 'class.follow' : 'class.place')
  return (
    <>
      {dwarfTypes.map((type) => {
        const move = getMove(type)
        if (!move) return null
        const { x, y, width, height } = getColumnRect(type, context)
        // On a vertical screen, it does not go under the button that shows the whole army
        const middle = Math.min(getPennantHeight(type, army.countGradesOfType(type, true), context), height - (places.isPortrait ? 6.5 : 1) - size / 2)
        return (
          <div key={type} css={[placeCss({ x: x + (width - size) / 2, y: y + middle - size / 2, width: size, height: size }), frontCss]}>
            <ItemMenuButton x={0} y={0} css={medallionCss(size)} style={{ backgroundColor: armyClasses[type].color }} aria-label={`${label} : ${t(`class.${type}`)}`} onClick={() => choose(move)}>
              <HandIcon />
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

const medallionCss = (size: number) => css`
  position: absolute;
  top: 50%;
  left: 50%;
  padding: 0;
  border: 0;
  font-size: ${size / 2}em;
  color: white;
  box-shadow:
    0 0 0 0.12em ${colors.gold},
    0 0.2em 0.6em 0.1em #000c;

  &:hover,
  &:focus-visible {
    filter: brightness(1.25);
  }

  > svg {
    height: 1.35em;
  }
`
