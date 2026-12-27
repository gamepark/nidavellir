import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { LocationDescription, Locator } from '@gamepark/react-game'
import { ButtonId, Modal } from './Modal'
import { AgeDeckLocator } from './AgeDeckLocator'
import { ArmyLocator } from './ArmyLocator'
import { CoinLocationDescription } from './CoinLocationDescription'
import { CampLocator } from './CampLocator'
import { CapturedLocator } from './CapturedLocator'
import { commandZoneLocator } from './CommandZoneLocator'
import { DiscardLocator } from './DiscardLocator'
import { Tavern } from '@gamepark/nidavellir/material/Tavern'
import { HiddenLocator } from './HiddenLocator'
import { OnCardLocator } from './OnCardLocator'
import { PlayerBoardSpaceLocator } from './PlayerBoardSpaceLocator'
import { PlayerHandLocator } from './PlayerHandLocator'
import { getPlaces, View } from './TableLayout'
import { TavernLocator } from './TavernLocator'

/** The heroes, the treasure and the distinctions are only displayed in a dialog: on the table, they come out of the button that opens it */
const inButton = (view: ButtonId) => new HiddenLocator((_, context) => getPlaces().getViewButton(view, context))

export const Locators: Record<LocationType, Locator<PlayerId, MaterialType, LocationType>> = {
  [LocationType.Age1Deck]: new AgeDeckLocator(),
  [LocationType.Age2Deck]: new AgeDeckLocator(),
  [LocationType.DistinctionsDeck]: inButton(Modal.Distinctions),
  [LocationType.HeroesDeck]: inButton(Modal.Heroes),
  [LocationType.PlayerBoard]: new PlayerBoardSpaceLocator(),
  [LocationType.Tavern]: new TavernLocator(),
  [LocationType.Treasure]: inButton(View.Treasure),
  [LocationType.Hand]: new PlayerHandLocator(),
  [LocationType.Discard]: new DiscardLocator(),
  [LocationType.Army]: new ArmyLocator(),
  [LocationType.CommandZone]: commandZoneLocator,
  [LocationType.Table]: new Locator(),
  [LocationType.Coin]: new Locator({ parentItemType: MaterialType.Coin, locationDescription: new CoinLocationDescription() }),
  [LocationType.Grade]: new Locator({
    locationDescription: new LocationDescription({ width: 2, height: 1 }),
    parentItemType: MaterialType.Card,
    positionOnParent: { x: 16, y: 10 }
  }),
  [LocationType.PlayerReminder]: new Locator(),
  [LocationType.Camp]: new CampLocator(),
  [LocationType.CampDeck]: new HiddenLocator((_, context) => getPlaces().getCamp(context)?.sign),
  [LocationType.Reserve]: inButton(Modal.Heroes),
  [LocationType.MythologyDeck]: new HiddenLocator((_, context) => getPlaces().getTavern(Tavern.DancingDragon, context).sign),
  [LocationType.OnCard]: new OnCardLocator(),
  [LocationType.Captured]: new CapturedLocator()
}
