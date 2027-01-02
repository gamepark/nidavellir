import { css } from '@emotion/react'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemMenuButton, useMaterialContext } from '@gamepark/react-game'
import { FC } from 'react'
import { commandZoneLocator } from '../locator/CommandZoneLocator'
import { cardRatio, getShownPlayer, isArmyFolded, plate } from '../locator/TableLayout'
import { cardDescription } from '../material/DwarfCardDescription'
import { placeCss } from './placeCss'
import { runeButtonCss } from './runeButtonCss'
import { RunePlate } from './RunePlate'
import { usePowers } from './usePowers'
import { useTable } from './useTable'

/** On each card of your command zone whose power can be used now: the plate that uses it, at the left of what is seen of the card */
export const PowerButtons: FC = () => {
  const { rules, player, context, places } = useTable()
  const materialContext = useMaterialContext()
  const powers = usePowers()
  if (getShownPlayer(context) !== player || isArmyFolded(context)) return null
  const width = places.isPortrait ? 5.8 : 5
  const height = width * plate.ratio
  return (
    <>
      {powers.map(({ index, label, use }) => {
        const item = rules.material(MaterialType.Card).getItem(index)
        const { x, y, scale } = commandZoneLocator.getPlace(item, { ...materialContext, type: MaterialType.Card, index, displayIndex: 0 })
        const cardWidth = cardDescription.width * scale
        const rect = { x: x - cardWidth / 2 - width * 0.62, y: y - (cardWidth * cardRatio) / 2 - 0.4, width, height }
        if (rect.y + height > places.table.yMax) return null
        return (
          <div key={index} css={[placeCss(rect), frontCss]}>
            <ItemMenuButton x={0} y={0} css={runeButtonCss} aria-label={label} title={label} onClick={use}>
              <RunePlate rune="power" />
            </ItemMenuButton>
          </div>
        )
      })}
    </>
  )
}

const frontCss = css`
  transform: translateZ(9em);
`
