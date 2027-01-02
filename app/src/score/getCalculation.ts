import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import Army from '@gamepark/nidavellir/rules/helpers/Army'
import { Score } from '@gamepark/nidavellir/rules/helpers/Score'

/** In figures only: the rules of each class are in the help of its cards */
export const getCalculation = (type: DwarfType, army: Army, score: Score) => {
  const grades = army.countGradesOfType(type)
  switch (type) {
    case DwarfType.Blacksmith:
      if (grades < 2) return undefined
      return grades > 4 ? `3 + 4 + … + ${grades + 2}` : Array.from({ length: grades }, (_, index) => index + 3).join(' + ')
    case DwarfType.Hunter:
      return grades > 1 ? `${grades} × ${grades}` : undefined
    case DwarfType.Miner:
      return grades > 1 ? `${army.sumGradesOfType(type)} × ${grades}` : undefined
    case DwarfType.Warrior:
      // The majority brings the value of the best coin
      return score.warriorMajority ? `${score.warrior - score.warriorMajority} + ${score.warriorMajority}` : undefined
    default:
      return undefined
  }
}
