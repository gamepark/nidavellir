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
import { armyColumns, getColumnRect, getGradesHeight, getPennantHeight, getShownPlayer, getWholeArmyButton, hasExpansion, isCommandZoneWide, pennantPoint, View } from '../locator/TableLayout'
import { armyClasses } from '../score/armyClasses'
import { ColumnDialog } from '../score/ColumnDialog'
import { displayFont, steelCss } from '../theme/theme'
import { placeCss } from './placeCss'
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
      {armyColumns.map((type) => (
        <div
          key={type}
          css={[
            placeCss({ ...getColumnRect(type, context), height: getPennantHeight(type, type === DwarfType.Neutral ? neutrals : army.countGradesOfType(type, true), context) }),
            type === DwarfType.Neutral ? [steelCss, neutralCss] : [columnCss(armyClasses[type].color), isFolded && foldedCss]
          ]}
        >
          <button
            css={[headerCss, places.isPortrait && [portraitHeaderCss, swipeCss]]}
            {...swipe}
            aria-label={t(`dwarf-card.class.${type}`)}
            onClick={() => (isFolded ? changeView(View.MyArmy) : type === DwarfType.Neutral && hasExpansion(context) ? setCommandOpen(true) : setOpenColumn(type))}
          >
            <img src={armyClasses[type].icon} alt="" css={type !== DwarfType.Neutral && whiteCss} />
            {type !== DwarfType.Neutral && <small css={army.countGradesOfType(type) > 9 && places.isPortrait && longCountCss}>×{army.countGradesOfType(type)}</small>}
            <b>{type === DwarfType.Neutral ? score.get(type) + score.artefacts + score.mythology : score.get(type)}</b>
          </button>
        </div>
      ))}
      {lines > 0 && !isFolded && lineY < first.y + first.height && <div css={[placeCss({ x: first.x - 0.4, y: lineY - 0.15, width: width + 0.8, height: 0.3 }), lineCss]} />}
      {button && (
        <button
          css={[placeCss(button), steelCss, wholeCss]}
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

/** Opaque under the header, then the map shows through */
const getCloth = (top: string, bottom: string) =>
  `linear-gradient(${top} 4em, color-mix(in srgb, ${top} 60%, transparent) 4em, color-mix(in srgb, ${bottom} 60%, transparent))`

const columnCss = (color: string) => css`
  pointer-events: none;
  background: ${getCloth(color, `color-mix(in srgb, ${color}, #000 38%)`)};
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - ${pennantPoint}em), 50% 100%, 0 calc(100% - ${pennantPoint}em));
  transition: height 0.2s;
`

/** Not a pennant: the heroes without a class and the distinctions do not belong to the lines */
const neutralCss = css`
  pointer-events: none;
  background: ${getCloth('#2d343b', '#171b20')};
  border-radius: 0.6em;
  box-shadow:
    0 0.4em 1em #000a,
    inset 0 0 0 0.2em #a58a5c;
  transition: height 0.2s;
`

/** Shorter, without the room for the cards */
const foldedCss = css`
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 1.4em), 50% 100%, 0 calc(100% - 1.4em));
`

const headerCss = css`
  pointer-events: auto;
  cursor: pointer;
  width: 100%;
  height: 4em;
  border: 0;
  background: none;
  display: flex;
  align-items: center;
  padding: 0 1em;
  color: white;
  border-bottom: 0.2em solid #fff6;
  text-shadow: 0 0.1em 0.3em #000a;
  font-family: ${displayFont};
  font-weight: bold;

  > img {
    height: 3em;
  }

  > small {
    font-size: 2.3em;
    margin-left: 0.3em;
  }

  > b {
    font-size: 3em;
    margin-left: auto;
  }
`

const portraitHeaderCss = css`
  padding: 0 0.5em;

  > img {
    height: 2.3em;
  }

  > small {
    font-size: 1.9em;
    margin-left: 0.15em;
  }

  > b {
    font-size: 2.5em;
  }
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

  > span {
    font: bold 2.2em/1 ${displayFont};
  }
`

/** Two digits, next to a score that may have three */
const longCountCss = css`
  && {
    font-size: 1.5em;
    margin-left: 0;
  }
`

const whiteCss = css`
  filter: brightness(0) invert(1);
`
