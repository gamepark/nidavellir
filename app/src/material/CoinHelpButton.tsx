import { css } from '@emotion/react'
import { faQuestion } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, ItemMenuButton } from '@gamepark/react-game'
import { MaterialItem, MaterialMoveBuilder } from '@gamepark/rules-api'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlayerHandLocator } from '../locator/PlayerHandLocator'
import { getPlaces } from '../locator/TableLayout'
import { colors } from '../theme/style'

/** A touch on the coin you selected puts it down: this is how you read what it does, on its top edge */
export const CoinHelpButton: FC<{ item: MaterialItem; context: ItemContext }> = ({ item, context }) => {
  const { t } = useTranslation()
  const { index, displayIndex } = context
  const label = t('coin.help')
  const locator = context.locators[LocationType.Hand] as PlayerHandLocator
  // The menu is as large as the coin: on a phone, the button is as large as a finger
  const size = (getPlaces().isPortrait ? 6.4 : 4) / (locator.getPlace(item, context).scale ?? 1)
  return (
    <ItemMenuButton
      x={0}
      y={-1.9}
      move={MaterialMoveBuilder.displayMaterialHelp(MaterialType.Coin, item, index, displayIndex)}
      options={{ transient: true }}
      css={buttonCss}
      style={{ width: `${size}em`, height: `${size}em` }}
      aria-label={label}
      title={label}
    >
      <span css={plateCss} style={{ fontSize: `${size * 0.4}em` }}>
        <FontAwesomeIcon icon={faQuestion} />
      </span>
    </ItemMenuButton>
  )
}

const buttonCss = css`
  padding: 0;
  border: 0;
  background: none;
`

const plateCss = css`
  display: grid;
  place-items: center;
  width: 1.7em;
  height: 1.7em;
  border-radius: 50%;
  background: linear-gradient(#4a545f, #14181d);
  box-shadow: 0 0 0 0.1em ${colors.gold};
  color: ${colors.text};

  > svg {
    height: 0.9em;
  }
`
