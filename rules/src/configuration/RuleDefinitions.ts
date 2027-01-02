import { RuleId } from '../rules/RuleId'
import { BidsRules } from '../rules/BidsRules'
import { EnterTheDwarvesRules } from '../rules/EnterTheDwarvesRules'
import { MaterialRulesPartCreator } from '@gamepark/rules-api'
import { UlineBidRules } from '../rules/UlineBidRules'
import { BidRevelationRules } from '../rules/BidRevelationRules'
import { TradeCoinRules } from '../rules/effect/TradeCoinRules'
import { ElavalandTurnRules } from '../rules/ElavalandTurnRules'
import { RecruitHeroRules } from '../rules/RecruitHeroRules'
import { TransformCoinRules } from '../rules/effect/TransformCoinRules'
import { KingsHandRules } from '../rules/distinctions/KingsHandRules'
import { HuntingMasterRules } from '../rules/distinctions/HuntingMasterRules'
import { CrownJewelerRules } from '../rules/distinctions/CrownJewelerRules'
import { KingsGreatArmorerRules } from '../rules/distinctions/KingsGreatArmorerRules'
import { PioneerOfTheKingdomRules } from '../rules/distinctions/PioneerOfTheKingdomRules'
import { GemTradeRules } from '../rules/GemTradeRules'
import { BonfurRules } from '../rules/heroes/BonfurRules'
import { DagdaRules } from '../rules/heroes/DagdaRules'
import { GridRules } from '../rules/heroes/GridRules'
import { ThrudRules } from '../rules/heroes/ThrudRules'
import { UlineRules } from '../rules/heroes/UlineRules'
import { YludRules } from '../rules/heroes/YludRules'
import { EndOfTurnRules } from '../rules/EndOfTurnRules'
import { EndOfAgeRules } from '../rules/EndOfAgeRules'
import { DrawCardsRules } from '../rules/DrawCardsRules'
import { CampDiscardRules } from '../rules/thingvellir/CampDiscardRules'
import { PickDiscardRules } from '../rules/thingvellir/PickDiscardRules'
import { PickCampRules } from '../rules/thingvellir/PickCampRules'
import { PlaceSpecialCardRules } from '../rules/thingvellir/PlaceSpecialCardRules'
import { VidofnirRules } from '../rules/thingvellir/VidofnirRules'
import { KhradRules } from '../rules/thingvellir/KhradRules'
import { HofudRules, HofudDiscardRules } from '../rules/thingvellir/HofudRules'
import { EnrollmentOrderRules, EnrollmentRules } from '../rules/thingvellir/EnrollmentRules'
import { BrisingamensRules } from '../rules/thingvellir/BrisingamensRules'
import { LokiRules, FreyaRules } from '../rules/idavoll/GodsRules'
import { FriggRules } from '../rules/idavoll/FriggRules'
import { OdinRules } from '../rules/idavoll/OdinRules'
import { SkymirRules } from '../rules/idavoll/SkymirRules'
import { HrungnirRules } from '../rules/idavoll/HrungnirRules'
import { OlrunRules } from '../rules/idavoll/OlrunRules'

export const rules: Record<RuleId, MaterialRulesPartCreator> = {
  [RuleId.EnterDwarves]: EnterTheDwarvesRules,
  [RuleId.Bids]: BidsRules,
  [RuleId.BidRevelation]: BidRevelationRules,
  [RuleId.UlineBid]: UlineBidRules,
  [RuleId.ElvalandTurn]: ElavalandTurnRules,
  [RuleId.RecruitHero]: RecruitHeroRules,
  [RuleId.TradeCoin]: TradeCoinRules,
  [RuleId.TransformCoin]: TransformCoinRules,
  [RuleId.KingsHand]: KingsHandRules,
  [RuleId.HuntingMaster]: HuntingMasterRules,
  [RuleId.CrownJeweler]: CrownJewelerRules,
  [RuleId.KingsGreatArmorer]: KingsGreatArmorerRules,
  [RuleId.PioneerOfTheKingdom]: PioneerOfTheKingdomRules,
  [RuleId.GemTrade]: GemTradeRules,
  [RuleId.Bonfur]: BonfurRules,
  [RuleId.Dagda]: DagdaRules,
  [RuleId.Grid]: GridRules,
  [RuleId.Thrud]: ThrudRules,
  [RuleId.Uline]: UlineRules,
  [RuleId.Ylud]: YludRules,
  [RuleId.EndOfTurn]: EndOfTurnRules,
  [RuleId.EndOfAge]: EndOfAgeRules,
  [RuleId.DrawCard]: DrawCardsRules,
  [RuleId.CampDiscard]: CampDiscardRules,
  [RuleId.PickDiscard]: PickDiscardRules,
  [RuleId.PickCamp]: PickCampRules,
  [RuleId.PlaceSpecialCard]: PlaceSpecialCardRules,
  [RuleId.Vidofnir]: VidofnirRules,
  [RuleId.Khrad]: KhradRules,
  [RuleId.Hofud]: HofudRules,
  [RuleId.HofudDiscard]: HofudDiscardRules,
  [RuleId.EnrollmentOrder]: EnrollmentOrderRules,
  [RuleId.Enrollment]: EnrollmentRules,
  [RuleId.Brisingamens]: BrisingamensRules,
  [RuleId.Loki]: LokiRules,
  [RuleId.Freya]: FreyaRules,
  [RuleId.Frigg]: FriggRules,
  [RuleId.Odin]: OdinRules,
  [RuleId.Skymir]: SkymirRules,
  [RuleId.Hrungnir]: HrungnirRules,
  [RuleId.Olrun]: OlrunRules
}
