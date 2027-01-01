import { Card, CardDeck } from '@gamepark/nidavellir/cards/Cards'
import { isOnPanel, panelLocator } from '../locator/PanelLocator'
import { Modal, openModal } from '../locator/Modal'
import { interfaceImages } from '../images/interfaceImages'
import { css } from '@emotion/react'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { CustomMoveType } from '@gamepark/nidavellir/moves/CustomMoveType'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { CardDescription, ItemContext } from '@gamepark/react-game'
import { isCustomMoveType, isMoveItemType, MaterialGame, MaterialItem, MaterialMove } from '@gamepark/rules-api'
import { sharpCss } from '../animation/sharpCss'
import { getOpenTavern, getPlaces, getSwappedCard, isCampOpen } from '../locator/TableLayout'
import { expansionBacks, expansionImages, getUnusedImages } from './expansionImages'
import { getCaptured } from './captured'
import { CardHelpDisplay } from './rules/CardHelpDisplay'
import { DwarfCardHelp } from './rules/DwarfCardHelp'
import Blacksmith1 from '../images/cards/age-card/blacksmith/Blacksmith1.jpg'
import Blacksmith2 from '../images/cards/age-card/blacksmith/Blacksmith2.jpg'
import BlacksmithKingsGreatArmorer from '../images/cards/age-card/blacksmith/BlacksmithKingsGreatArmorer.jpg'
import ExplorerGrade5_1 from '../images/cards/age-card/explorer/ExplorerGrade5_1.jpg'
import ExplorerGrade5_2 from '../images/cards/age-card/explorer/ExplorerGrade5_2.jpg'
import ExplorerGrade6_1 from '../images/cards/age-card/explorer/ExplorerGrade6_1.jpg'
import ExplorerGrade6_2 from '../images/cards/age-card/explorer/ExplorerGrade6_2.jpg'
import ExplorerGrade7_1 from '../images/cards/age-card/explorer/ExplorerGrade7_1.jpg'
import ExplorerGrade7_2 from '../images/cards/age-card/explorer/ExplorerGrade7_2.jpg'
import ExplorerGrade8_1 from '../images/cards/age-card/explorer/ExplorerGrade8_1.jpg'
import ExplorerGrade8_2 from '../images/cards/age-card/explorer/ExplorerGrade8_2.jpg'
import ExplorerGrade9_1 from '../images/cards/age-card/explorer/ExplorerGrade9_1.jpg'
import ExplorerGrade9_2 from '../images/cards/age-card/explorer/ExplorerGrade9_2.jpg'
import ExplorerGrade10_1 from '../images/cards/age-card/explorer/ExplorerGrade10_1.jpg'
import ExplorerGrade10_2 from '../images/cards/age-card/explorer/ExplorerGrade10_2.jpg'
import ExplorerGrade11_1 from '../images/cards/age-card/explorer/ExplorerGrade11_1.jpg'
import ExplorerGrade11_2 from '../images/cards/age-card/explorer/ExplorerGrade11_2.jpg'
import ExplorerGrade12_1 from '../images/cards/age-card/explorer/ExplorerGrade12_1.jpg'
import ExplorerGrade12_2 from '../images/cards/age-card/explorer/ExplorerGrade12_2.jpg'
import Hunter1 from '../images/cards/age-card/hunter/Hunter1.jpg'
import Hunter2 from '../images/cards/age-card/hunter/Hunter2.jpg'
import MinerGrade0_1 from '../images/cards/age-card/miner/MinerGrade0_1.jpg'
import MinerGrade0_2 from '../images/cards/age-card/miner/MinerGrade0_2.jpg'
import MinerGrade1_1 from '../images/cards/age-card/miner/MinerGrade1_1.jpg'
import MinerGrade1_2 from '../images/cards/age-card/miner/MinerGrade1_2.jpg'
import MinerGrade2_1 from '../images/cards/age-card/miner/MinerGrade2_1.jpg'
import MinerGrade2_2 from '../images/cards/age-card/miner/MinerGrade2_2.jpg'
import RoyalOffering3 from '../images/cards/age-card/royal-offering/RoyalOffering3.jpg'
import RoyalOffering5 from '../images/cards/age-card/royal-offering/RoyalOffering5.jpg'
import WarriorGrade3_1 from '../images/cards/age-card/warrior/WarriorGrade3_1.jpg'
import WarriorGrade3_2 from '../images/cards/age-card/warrior/WarriorGrade3_2.jpg'
import WarriorGrade4_1 from '../images/cards/age-card/warrior/WarriorGrade4_1.jpg'
import WarriorGrade4_2 from '../images/cards/age-card/warrior/WarriorGrade4_2.jpg'
import WarriorGrade5_1 from '../images/cards/age-card/warrior/WarriorGrade5_1.jpg'
import WarriorGrade5_2 from '../images/cards/age-card/warrior/WarriorGrade5_2.jpg'
import WarriorGrade6_1 from '../images/cards/age-card/warrior/WarriorGrade6_1.jpg'
import WarriorGrade6_2 from '../images/cards/age-card/warrior/WarriorGrade6_2.jpg'
import WarriorGrade7_1 from '../images/cards/age-card/warrior/WarriorGrade7_1.jpg'
import WarriorGrade7_2 from '../images/cards/age-card/warrior/WarriorGrade7_2.jpg'
import WarriorGrade8_1 from '../images/cards/age-card/warrior/WarriorGrade8_1.jpg'
import WarriorGrade8_2 from '../images/cards/age-card/warrior/WarriorGrade8_2.jpg'
import WarriorGrade9_1 from '../images/cards/age-card/warrior/WarriorGrade9_1.jpg'
import WarriorGrade9_2 from '../images/cards/age-card/warrior/WarriorGrade9_2.jpg'
import WarriorGrade10_1 from '../images/cards/age-card/warrior/WarriorGrade10_1.jpg'
import WarriorGrade10_2 from '../images/cards/age-card/warrior/WarriorGrade10_2.jpg'

import Age1Back from '../images/cards/age-card/age1-back.jpg'
import Age2Back from '../images/cards/age-card/age2-back.jpg'
import HeroBack from '../images/cards/heroes/back.jpg'

import Aegur from '../images/cards/heroes/Aegur.jpg'
import Aral from '../images/cards/heroes/Aral.jpg'
import Astrid from '../images/cards/heroes/Astrid.jpg'
import Bonfur from '../images/cards/heroes/Bonfur.jpg'
import Dagda from '../images/cards/heroes/Dagda.jpg'
import DwergAesir from '../images/cards/heroes/DwergAesir.jpg'
import DwergBergelmir from '../images/cards/heroes/DwergBergelmir.jpg'
import DwergJungir from '../images/cards/heroes/DwergJungir.jpg'
import DwergSigmir from '../images/cards/heroes/DwergSigmir.jpg'
import DwergYmir from '../images/cards/heroes/DwergYmir.jpg'
import Grid from '../images/cards/heroes/Grid.jpg'
import Hourya from '../images/cards/heroes/Hourya.jpg'
import Idunn from '../images/cards/heroes/Idunn.jpg'
import Kraal from '../images/cards/heroes/Kraal.jpg'
import Lokdur from '../images/cards/heroes/Lokdur.jpg'
import Skaa from '../images/cards/heroes/Skaa.jpg'
import Tarah from '../images/cards/heroes/Tarah.jpg'
import Thrud from '../images/cards/heroes/Thrud.jpg'
import Uline from '../images/cards/heroes/Uline.jpg'
import Ylud from '../images/cards/heroes/Ylud.jpg'
import Zoral from '../images/cards/heroes/Zoral.jpg'
import { colors } from '../theme/style'

export class DwarfCardDescription extends CardDescription {
  width = 5.4
  height = 8
  borderRadius = 0.3

  /** The first pieces to load also bring the pictures that belong to no piece. The cards of an expansion only come with it */
  getImages(game?: MaterialGame) {
    const unused = getUnusedImages(game)
    return [...interfaceImages, ...super.getImages()].filter((image) => !unused.includes(image))
  }

  helpDisplay = CardHelpDisplay

  /** A giant leaves some room for the card under him */
  getHelpDisplayExtraCss(item: MaterialItem, context: ItemContext) {
    // The usual css turns over a card that is face down
    return [super.getHelpDisplayExtraCss(item, context), getCaptured(context.index, context.rules) && (getPlaces().isPortrait ? smallerCss : besideCss)]
  }

  backImages = {
    [CardDeck.Age1]: Age1Back,
    [CardDeck.Age2]: Age2Back,
    [CardDeck.Hero]: HeroBack,
    ...expansionBacks
  }

  images = {
    [Card.WarriorGrade3_1]: WarriorGrade3_1, // 0
    [Card.WarriorGrade3_2]: WarriorGrade3_2, // 1
    [Card.WarriorGrade4_1]: WarriorGrade4_1, // 0
    [Card.WarriorGrade4_2]: WarriorGrade4_2, // 1
    [Card.WarriorGrade5_1]: WarriorGrade5_1, // 0
    [Card.WarriorGrade5_2]: WarriorGrade5_2, // 1
    [Card.WarriorGrade6_1]: WarriorGrade6_1, // 1
    [Card.WarriorGrade6_2]: WarriorGrade6_2, // 1
    [Card.WarriorGrade7_1]: WarriorGrade7_1, // 0
    [Card.WarriorGrade7_2]: WarriorGrade7_2, // 1
    [Card.WarriorGrade8_1]: WarriorGrade8_1, // 0
    [Card.WarriorGrade8_2]: WarriorGrade8_2, // 1
    [Card.WarriorGrade9_1]: WarriorGrade9_1, // 0
    [Card.WarriorGrade9_2]: WarriorGrade9_2, // 1
    [Card.WarriorGrade10_1]: WarriorGrade10_1, // 0
    [Card.WarriorGrade10_2]: WarriorGrade10_2, // 1
    [Card.Hunter1]: Hunter1, // 4
    [Card.Hunter2]: Hunter2, // 4
    [Card.MinerGrade0_1]: MinerGrade0_1, // 2
    [Card.MinerGrade0_2]: MinerGrade0_2, // 1
    [Card.MinerGrade1_1]: MinerGrade1_1, // 1
    [Card.MinerGrade1_2]: MinerGrade1_2, // 2
    [Card.MinerGrade2_1]: MinerGrade2_1, // 1
    [Card.MinerGrade2_2]: MinerGrade2_2, // 1
    [Card.Blacksmith1]: Blacksmith1, // 5
    [Card.Blacksmith2]: Blacksmith2, // 5
    [Card.ExplorerGrade5_1]: ExplorerGrade5_1, // 0
    [Card.ExplorerGrade5_2]: ExplorerGrade5_2, // 1
    [Card.ExplorerGrade6_1]: ExplorerGrade6_1, // 0
    [Card.ExplorerGrade6_2]: ExplorerGrade6_2, // 1
    [Card.ExplorerGrade7_1]: ExplorerGrade7_1, // 0
    [Card.ExplorerGrade7_2]: ExplorerGrade7_2, // 1
    [Card.ExplorerGrade8_1]: ExplorerGrade8_1, // 0
    [Card.ExplorerGrade8_2]: ExplorerGrade8_2, // 1
    [Card.ExplorerGrade9_1]: ExplorerGrade9_1, // 0
    [Card.ExplorerGrade9_2]: ExplorerGrade9_2, // 1
    [Card.ExplorerGrade10_1]: ExplorerGrade10_1, // 0
    [Card.ExplorerGrade10_2]: ExplorerGrade10_2, // 1
    [Card.ExplorerGrade11_1]: ExplorerGrade11_1, // 0
    [Card.ExplorerGrade11_2]: ExplorerGrade11_2, // 1
    [Card.ExplorerGrade12_1]: ExplorerGrade12_1, // 0
    [Card.ExplorerGrade12_2]: ExplorerGrade12_2, // 1
    [Card.RoyalOffering3]: RoyalOffering3, // 0
    [Card.RoyalOffering5]: RoyalOffering5, // 3
    [Card.BlacksmithKingsGreatArmorer]: BlacksmithKingsGreatArmorer,

    [Card.Bonfur]: Bonfur,
    [Card.Aegur]: Aegur,
    [Card.Dagda]: Dagda,
    [Card.Aral]: Aral,
    [Card.Kraal]: Kraal,
    [Card.Tarah]: Tarah,
    [Card.Lokdur]: Lokdur,
    [Card.Zoral]: Zoral,
    [Card.Idunn]: Idunn,
    [Card.Hourya]: Hourya,
    [Card.Astrid]: Astrid,
    [Card.DwergYmir]: DwergYmir,
    [Card.DwergAesir]: DwergAesir,
    [Card.DwergSigmir]: DwergSigmir,
    [Card.DwergJungir]: DwergJungir,
    [Card.DwergBergelmir]: DwergBergelmir,
    [Card.Thrud]: Thrud,
    [Card.Ylud]: Ylud,
    [Card.Skaa]: Skaa,
    [Card.Uline]: Uline,
    [Card.Grid]: Grid,
    ...expansionImages
  }

  help = DwarfCardHelp

  /** A card you must lose or place comes on the panel that asks for it, and is dragged from there */
  getLocator(item: MaterialItem, context: ItemContext) {
    return isOnPanel(item, context) ? panelLocator : super.getLocator(item, context)
  }

  /** Before the bids, Loki reserves the card you touch, and Freya swaps it with the one you touched before */
  canShortClick(move: MaterialMove, context: ItemContext) {
    const { index } = context
    if (isMoveItemType(MaterialType.PowerToken)(move)) return move.location.type === LocationType.OnCard && move.location.parent === index
    if (isCustomMoveType(CustomMoveType.SwapCards)(move)) {
      const first = getSwappedCard(context)
      return first !== undefined && first !== index && move.data.includes(first) && move.data.includes(index)
    }
    return super.canShortClick(move, context)
  }

  /** With Freya, the first card you touch stays selected (see the menu of the coins) */
  getItemMenu(item: MaterialItem, { index }: ItemContext, legalMoves: MaterialMove[]) {
    if (item.location.type !== LocationType.Tavern) return undefined
    return legalMoves.some((move) => isCustomMoveType(CustomMoveType.SwapCards)(move) && move.data.includes(index)) ? <></> : undefined
  }

  /** The discard pile can be opened, but there is nothing to play there */
  highlight(item: MaterialItem) {
    return item.location.type === LocationType.Discard ? false : undefined
  }

  /** The discard pile opens as a whole */
  getShortClickLocalMove(context: ItemContext) {
    const isDiscarded = context.rules.material(MaterialType.Card).getItem(context.index)?.location.type === LocationType.Discard
    return isDiscarded ? openModal(Modal.Discard) : super.getShortClickLocalMove(context)
  }

  /** When a giant waits for this card, the player must see both choices */
  canDrag(move: MaterialMove, context: ItemContext) {
    return super.canDrag(move, context) && !isAwaitedByGiant(context)
  }

  getItemExtraCss(item: MaterialItem, context: ItemContext) {
    // The camp steps back once it is closed, like the taverns that are not being played
    if (item.location.type === LocationType.Camp) return getOpenTavern(context) !== undefined && !isCampOpen(context) && dimCss
    if (item.location.type !== LocationType.Tavern) return undefined
    if (item.selected) return selectedCss
    return getPlaces().getTavern(item.location.id, context).isBehind ? dimCss : getOpenTavern(context) === item.location.id && sharpCss
  }
}

const besideCss = css`
  font-size: 6.2em;
`

const smallerCss = css`
  font-size: min(3.4vh, 8vw);
`

const isAwaitedByGiant = ({ rules, player, index }: ItemContext) =>
  player !== undefined && !!rules.remind(Memory.Idavoll) && rules.getLegalMoves(player).some((move) => isMoveItemType(MaterialType.Card)(move) && move.itemIndex === index && move.location.type === LocationType.Captured)

const selectedCss = css`
  outline: 0.3em solid ${colors.gold};
`

const dimCss = css`
  opacity: 0.85;

  /* The pointer is over the item, not over what is displayed. As long as it is translucent, it cannot come in front of the other cards */
  *:hover > & {
    opacity: 1;
  }
`

export const cardDescription = new DwarfCardDescription()
