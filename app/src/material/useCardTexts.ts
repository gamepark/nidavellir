import { Card, Cards, isAnyClassCard, isArtefact, isAse, isGiant, isHero, isMercenary, isMythicalAnimal, isRoyalOffering, isValkyrie } from '@gamepark/nidavellir/cards/Cards'
import { DwarfDescription, getTypes } from '@gamepark/nidavellir/cards/DwarfDescription'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { HeroDescription } from '@gamepark/nidavellir/cards/HeroDescription'
import { RoyalOfferingDescription } from '@gamepark/nidavellir/cards/RoyalOfferingDescription'
import { useTranslation } from 'react-i18next'
import { getHeroName } from '../table/heroName'

export type CardFamily = 'artefact' | 'mercenary' | 'giant' | 'animal' | 'ase' | 'valkyrie'

const families: [CardFamily, (card: Card) => boolean][] = [
  ['artefact', isArtefact],
  ['mercenary', isMercenary],
  ['giant', isGiant],
  ['animal', isMythicalAnimal],
  ['ase', isAse],
  ['valkyrie', isValkyrie]
]

export const getCardFamily = (card: Card) => families.find(([, isMember]) => isMember(card))?.[0]

/** The points of the grades, for a dwarf */
const getValue = (card: Card, type: DwarfType) => (Cards[card] as DwarfDescription).grades?.[type]?.[0] ?? 0

/** The name of a card, and what it does in a few words */
export const useCardTexts = () => {
  const { t } = useTranslation()
  const getGrade = (card: Card, type: DwarfType) => t('card.grade', { type: t(`dwarf-card.class.${type}`), points: getValue(card, type) })
  return {
    getName(card: Card) {
      if (isHero(card)) return getHeroName(t(`hero.name.${card}`))
      if (isRoyalOffering(card)) return t('royal-offering.name')
      if (isMercenary(card)) return t('card.mercenary')
      if (getCardFamily(card) || isAnyClassCard(card)) return t(`card.name.${card}`)
      const type = getTypes(Cards[card] as DwarfDescription)[0]
      return getGrade(card, type)
    },
    getText(card: Card) {
      if (isHero(card)) return t(`hero.text.${card}`, { grades: (Cards[card] as HeroDescription).minGrades })
      if (isRoyalOffering(card)) return t('help.offering', { bonus: (Cards[card] as RoyalOfferingDescription).bonus })
      if (isMercenary(card)) {
        const [first, second] = getTypes(Cards[card] as DwarfDescription)
        return t('card.mercenary.text', { first: getGrade(card, first), second: getGrade(card, second) })
      }
      if (getCardFamily(card) || isAnyClassCard(card)) return t(`card.text.${card}`)
      return t(`help.class.${getTypes(Cards[card] as DwarfDescription)[0]}`)
    }
  }
}
