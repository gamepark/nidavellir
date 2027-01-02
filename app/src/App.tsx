import { MaterialGame } from '@gamepark/rules-api'
import { FC, useEffect, useState } from 'react'
import { GameDisplay } from './GameDisplay'
import { FailuresDialog, FullscreenDialog, MaterialHeader, MaterialLoadingScreen, Menu, useGame } from '@gamepark/react-game'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { RuleId } from '@gamepark/nidavellir/rules/RuleId'
import { EnterDwarvesHeader } from './headers/EnterDwarvesHeader'
import { BidHeader } from './headers/BidHeader'
import { BidRevelationHeader } from './headers/BidRevelationHeader'
import { UlineBidHeader } from './headers/UlineBidHeader'
import { ElvalandTurnHeader } from './headers/ElvalandTurnHeader'
import { RecruitHeroHeader } from './headers/RecruitHeroHeader'
import { GemTradeHeader } from './headers/GemTradeHeader'
import { TradeCoinHeader } from './headers/TradeCoinHeader'
import { TransformCoinHeader } from './headers/TransformCoinHeader'
import { HuntingMasterHeader } from './headers/HuntingMasterHeader'
import { CrownJewelerHeader } from './headers/CrownJewelerHeader'
import { KingsHandHeader } from './headers/KingsHandHeader'
import { KingsGreatArmorerHeader } from './headers/KingsGreatArmorerHeader'
import { PioneerOfTheKingdomHeader } from './headers/PioneerOfTheKingdomHeader'
import { BonfurHeader } from './headers/BonfurHeader'
import { DagdaHeader } from './headers/DagdaHeader'
import { DrawCardHeader } from './headers/DrawCardHeader'
import { ThrudHeader } from './headers/ThrudHeader'
import { UlineHeader } from './headers/UlineHeader'
import { ExpansionHeader } from './headers/ExpansionHeader'
import { YludHeader } from './headers/YludHeader'

export default function App() {
  const game = useGame<MaterialGame>()
  const [isJustDisplayed, setJustDisplayed] = useState(true)
  const [isImagesLoading, setImagesLoading] = useState(true)
  useEffect(() => {
    setTimeout(() => setJustDisplayed(false), 1000)
  }, [])
  const loading = !game || isJustDisplayed || isImagesLoading
  return (
    <>
      <GameDisplay />
      <MaterialLoadingScreen display={loading} extensionBoxes={getExtensionBoxes(game)} onImagesLoad={() => setImagesLoading(false)} />
      <MaterialHeader rulesStepsHeaders={RulesHeaders} loading={loading} />
      <Menu />
      <FailuresDialog />
      <FullscreenDialog />
    </>
  )
}

/** All of them are loaded at once: those that are played appear beside the box of the game */
const getExtensionBoxes = (game?: MaterialGame) => [
  { image: '/box-thingvellir.png', played: !!game?.memory[Memory.Thingvellir] },
  { image: '/box-idavoll.png', played: !!game?.memory[Memory.Idavoll] }
]

const RulesHeaders: Record<RuleId, FC> = {
  [RuleId.EnterDwarves]: EnterDwarvesHeader,
  [RuleId.Bids]: BidHeader,
  [RuleId.BidRevelation]: BidRevelationHeader,
  [RuleId.UlineBid]: UlineBidHeader,
  [RuleId.ElvalandTurn]: ElvalandTurnHeader,
  [RuleId.RecruitHero]: RecruitHeroHeader,
  [RuleId.TradeCoin]: TradeCoinHeader,
  [RuleId.TransformCoin]: TransformCoinHeader,
  [RuleId.KingsHand]: KingsHandHeader,
  [RuleId.HuntingMaster]: HuntingMasterHeader,
  [RuleId.CrownJeweler]: CrownJewelerHeader,
  [RuleId.KingsGreatArmorer]: KingsGreatArmorerHeader,
  [RuleId.PioneerOfTheKingdom]: PioneerOfTheKingdomHeader,
  [RuleId.GemTrade]: GemTradeHeader,
  [RuleId.Bonfur]: BonfurHeader,
  [RuleId.Dagda]: DagdaHeader,
  [RuleId.Grid]: TransformCoinHeader,
  [RuleId.Thrud]: ThrudHeader,
  [RuleId.Uline]: UlineHeader,
  [RuleId.Ylud]: YludHeader,
  [RuleId.EndOfTurn]: () => <p></p>,
  [RuleId.EndOfAge]: () => <p></p>,
  [RuleId.DrawCard]: DrawCardHeader,
  [RuleId.CampDiscard]: ExpansionHeader,
  [RuleId.PickDiscard]: ExpansionHeader,
  [RuleId.PickCamp]: ExpansionHeader,
  [RuleId.PlaceSpecialCard]: ExpansionHeader,
  [RuleId.Vidofnir]: ExpansionHeader,
  [RuleId.Khrad]: ExpansionHeader,
  [RuleId.Hofud]: ExpansionHeader,
  [RuleId.HofudDiscard]: ExpansionHeader,
  [RuleId.EnrollmentOrder]: ExpansionHeader,
  [RuleId.Enrollment]: ExpansionHeader,
  [RuleId.Brisingamens]: ExpansionHeader,
  [RuleId.Loki]: ExpansionHeader,
  [RuleId.Freya]: ExpansionHeader,
  [RuleId.Frigg]: ExpansionHeader,
  [RuleId.Odin]: ExpansionHeader,
  [RuleId.Skymir]: ExpansionHeader,
  [RuleId.Hrungnir]: ExpansionHeader,
  [RuleId.Olrun]: ExpansionHeader
}
