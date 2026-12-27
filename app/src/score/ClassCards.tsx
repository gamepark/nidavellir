import { css } from '@emotion/react'
import { Cards, isRoyalOffering } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, dwarfTypes, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { getAgeCards } from '@gamepark/nidavellir/configuration/CardsMinPlayers'
import { FC, Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { useTable } from '../table/useTable'
import { displayFont } from '../theme/theme'
import { armyClasses } from './armyClasses'

/** How many cards of each class are in the decks of the two ages: it depends on the number of players */
export const ClassCards: FC<{ type?: DwarfType }> = ({ type }) => {
  const { t } = useTranslation()
  const { rules } = useTable()
  const players = rules.players.length
  return (
    <div css={gridCss}>
      <span>{t('help.cards', { players })}</span>
      {dwarfTypes.map((dwarf) => (
        <span key={dwarf} css={[cellCss, dwarf === type && currentCss]} style={{ background: armyClasses[dwarf].color }}>
          <img src={armyClasses[dwarf].icon} alt={t(`dwarf-card.class.${dwarf}`)} />
        </span>
      ))}
      {[1, 2].map((age) => {
        const cards = getAgeCards(age, players).filter((card) => !isRoyalOffering(card))
        return (
          <Fragment key={age}>
            <span>{t('help.age', { age })}</span>
            {dwarfTypes.map((dwarf) => (
              <b key={dwarf} css={[cellCss, dwarf === type && currentCss]}>
                {cards.filter((card) => getTypes(Cards[card] as DwarfDescription).includes(dwarf)).length}
              </b>
            ))}
          </Fragment>
        )
      })}
    </div>
  )
}

const gridCss = css`
  display: grid;
  grid-template-columns: minmax(6em, 1fr) repeat(5, minmax(2em, 2.8em));
  align-items: center;
  margin: 0.8em 0;
  padding: 0.5em 0.8em;
  background: #0b0e1599;
`

const cellCss = css`
  padding: 0.2em 0;
  text-align: center;
  font: bold 1.2em ${displayFont};

  > img {
    display: block;
    height: 1.1em;
    margin: 0 auto;
    filter: brightness(0) invert(1);
  }
`

const currentCss = css`
  background: #ffffff26;
`
