import { css } from '@emotion/react'
import { CardId, isHero } from '@gamepark/nidavellir/cards/Cards'
import { DwarfType, dwarfTypes } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CommandDialog } from '../dialog/CommandDialog'
import { armyColumns, getColumnRect, getGradesHeight, getPennantHeight, getShownPlayer, getWholeArmyButton, hasExpansion, isCommandZoneWide, View } from '../locator/TableLayout'
import { ColumnDialog } from '../score/ColumnDialog'
import { displayFont, steelCss } from '../theme/theme'
import { columnCss, columnHeaderCss, narrowHeaderCss } from './columnCss'
import { ColumnHeader } from './ColumnHeader'
import { litCss, unlitCss, useTutorialLight } from '../tutorial/useTutorialLight'
import { placeCss, underScreen } from './placeCss'
import { swipeCss, useArmySwipe } from './useArmySwipe'
import { useChangeView, useTable } from './useTable'

/**
 * Under the cards of the army: one pennant per class, with its grades and its points.
 * A click on their headers tells where the points come from. When the army is folded, it opens it.
 */
export const ArmyColumns: FC = () => {
  const { t } = useTranslation()
  const { rules, context, places } = useTable()
  const changeView = useChangeView()
  const swipe = useArmySwipe()
  const [openColumn, setOpenColumn] = useState<DwarfType>()
  const light = useTutorialLight()
  const [isCommandOpen, setCommandOpen] = useState(false)
  const { isFolded } = places.getArmy(context)
  const player = getShownPlayer(context)
  const army = new Army(rules.game, player)
  const command = rules.material(MaterialType.Card).location(LocationType.CommandZone).player(player)
  const heroes = command.id(({ front }: CardId) => front === undefined || isHero(front)).length
  const distinctions = rules.material(MaterialType.Distinction).location(LocationType.CommandZone).player(player).length
  const others = command.length - heroes
  // On a wide screen, the cards of the expansions have their own column
  const neutrals = isCommandZoneWide(context) ? Math.max(heroes + distinctions, others) : heroes + distinctions + others
  const score = new Score(rules.game, player)
  const lines = Math.min(...dwarfTypes.map((type) => army.countGradesOfType(type)))
  const first = getColumnRect(armyColumns[0], context)
  const last = getColumnRect(dwarfTypes[dwarfTypes.length - 1], context)
  const width = last.x + last.width - first.x
  const button = getWholeArmyButton(context)
  const lineY = first.y + getGradesHeight(DwarfType.Blacksmith, lines, context)
  return (
    <>
      {/* For a finger: the folded army opens from anywhere at the bottom of the screen */}
      {isFolded && (
        <div
          css={[placeCss({ x: places.table.xMin, y: first.y - 0.6, width: places.table.xMax - places.table.xMin, height: places.table.yMax + underScreen - first.y + 0.6 }), swipeCss, buttonCss]}
          {...swipe}
          onClick={() => changeView(View.MyArmy)}
        />
      )}
      {armyColumns.map((type) => (
        <div
          key={type}
          css={[
            placeCss({ ...getColumnRect(type, context), height: getPennantHeight(type, type === DwarfType.Neutral ? neutrals : army.countGradesOfType(type, true), context) }),
            columnCss(type),
            type !== DwarfType.Neutral && isFolded && foldedCss,
            passThroughCss,
            light?.columns.includes(type) && litCss
          ]}
        >
          <button
            css={[columnHeaderCss, buttonCss, places.isPortrait && [narrowHeaderCss, swipeCss]]}
            {...swipe}
            aria-label={t(`dwarf-card.class.${type}`)}
            onClick={() => (isFolded ? changeView(View.MyArmy) : type === DwarfType.Neutral && hasExpansion(context) ? setCommandOpen(true) : setOpenColumn(type))}
          >
            <ColumnHeader
              type={type}
              ranks={army.countGradesOfType(type)}
              points={type === DwarfType.Neutral ? score.get(type) + score.artefacts + score.mythology : score.get(type)}
              isNarrow={places.isPortrait}
            />
          </button>
        </div>
      ))}
      {lines > 0 && !isFolded && lineY < first.y + first.height && <div css={[placeCss({ x: first.x - 0.4, y: lineY - 0.15, width: width + 0.8, height: 0.3 }), lineCss, light && !light.hasGrades && unlitCss]} />}
      {button && (
        <button
          css={[placeCss(button), steelCss, wholeCss, light && unlitCss]}
          onClick={() => changeView(View.WholeArmy + player)}
        >
          <span>▲ {t('view.army.whole')}</span>
        </button>
      )}
      {isCommandOpen && <CommandDialog player={player} close={() => setCommandOpen(false)} />}
      {openColumn !== undefined && <ColumnDialog type={openColumn} player={player} close={() => setOpenColumn(undefined)} />}
    </>
  )
}

/** The cards lie on it */
const passThroughCss = css`
  pointer-events: none;
`

const buttonCss = css`
  pointer-events: auto;
  cursor: pointer;
`

/** Shorter, without the room for the cards */
const foldedCss = css`
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 1.4em), 50% 100%, 0 calc(100% - 1.4em));
`

/** Above it, the lines of five grades that are complete */
const lineCss = css`
  transform: translateZ(4em);
  pointer-events: none;
  border-radius: 0.2em;
  background: #ffd76a;
  box-shadow: 0 0 1em 0.2em #f0b93c;
`

const wholeCss = css`
  transform: translateZ(5em);
  border: 0;
  border-radius: 0.5em 0.5em 0 0;
  cursor: pointer;

  /* For a finger */
  &::after {
    content: '';
    position: absolute;
    inset: -1.9em 0 0;
  }

  > span {
    font: bold 2.2em/1 ${displayFont};
  }
`
