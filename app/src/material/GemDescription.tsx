import { css } from '@emotion/react'
import { Gem } from '@gamepark/nidavellir/material/Gem'
import { ItemContext, SoundKit, TokenDescription } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import Images from '../images/Images'
import { GemHelp } from './rules/GemHelp'

export class GemDescription extends TokenDescription {
  width = 5.2
  /** Stones, not cardboard */
  soundKit = SoundKit.Chip
  ratio = 300 / 453
  images = {
    [Gem.Gem1]: Images.Gem1,
    [Gem.Gem2]: Images.Gem2,
    [Gem.Gem3]: Images.Gem3,
    [Gem.Gem4]: Images.Gem4,
    [Gem.Gem5]: Images.Gem5,
    [Gem.Gem6]: Images.Gem6
  }

  transparency = true
  help = GemHelp

  /** In the tutorial, everybody has the time to follow them to the middle of the table */
  getItemExtraCss(_item: MaterialItem, { rules }: ItemContext) {
    return rules.game.tutorial && slowCss
  }

  /** On a phone, the picture leaves the screen to the text */
  getHelpDisplayExtraCss(item: MaterialItem, context: ItemContext) {
    return [super.getHelpDisplayExtraCss(item, context), helpPictureCss]
  }

  getFrontExtraCss() {
    return gemShadowCss
  }
}

const helpPictureCss = css`
  @media (orientation: portrait) {
    font-size: min(2.2vh, 5vw);
  }
`

const slowCss = css`
  transition: transform 0.7s ease-in-out !important;

  @media (prefers-reduced-motion: reduce) {
    transition: none !important;
  }
`

const gemShadowCss = css`
  filter: drop-shadow(0 0 0.1em black) drop-shadow(0 0 0.1em black);
`

export const gemDescription = new GemDescription()
