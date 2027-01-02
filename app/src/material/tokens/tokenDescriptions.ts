import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { css } from '@emotion/react'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { ItemContext, TokenDescription } from '@gamepark/react-game'
import { MaterialMoveBuilder } from '@gamepark/rules-api'
import power from '../../images/tokens/power.png'
import { armyClasses } from '../../score/armyClasses'
import { captureImages } from './tokenImages'

/** A token on a card is part of it: a click opens the sheet of the card */
abstract class CardTokenDescription extends TokenDescription {
  displayInParentItemHelp = true

  /** It can be clicked, but there is nothing to play */
  highlight() {
    return false
  }

  getShortClickLocalMove({ rules, type, index }: ItemContext) {
    const parent = rules.material(type).getItem(index).location.parent!
    return MaterialMoveBuilder.displayMaterialHelp(MaterialType.Card, rules.material(MaterialType.Card).getItem(parent), parent)
  }
}

/** The star of an Ase: the power has not been used yet */
class PowerTokenDescription extends CardTokenDescription {
  width = 1.35
  ratio = 200 / 173
  transparency = true
  image = power
}

/** On a giant: the class he is waiting for */
class CaptureTokenDescription extends CardTokenDescription {
  width = 0.9
  ratio = 200 / 282
  transparency = true
  images = captureImages
}

/** On Ölrun: the class she follows */
class ClassTokenDescription extends CardTokenDescription {
  width = 1.15
  ratio = 1
  borderRadius = 0.2
  images = Object.fromEntries(Object.entries(armyClasses).map(([type, { icon }]) => [type, icon]))

  getFrontExtraCss(type: DwarfType) {
    return css`
      && {
        background-color: ${armyClasses[type].color};
        background-size: 76%;
        background-position: center;
        background-repeat: no-repeat;
      }
    `
  }
}

export const powerTokenDescription = new PowerTokenDescription()
export const captureTokenDescription = new CaptureTokenDescription()
export const classTokenDescription = new ClassTokenDescription()
