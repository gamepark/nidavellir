import { Card, CardDeck } from '@gamepark/nidavellir/cards/Cards'
import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { MaterialGame } from '@gamepark/rules-api'
import Andumia from '../images/cards/heroes/Andumia.jpg'
import Holda from '../images/cards/heroes/Holda.jpg'
import Khrad from '../images/cards/heroes/Khrad.jpg'
import Jarika from '../images/cards/heroes/Jarika.jpg'
import Olwyn from '../images/cards/heroes/Olwyn.jpg'
import Zolkur from '../images/cards/heroes/Zolkur.jpg'
import MercenaryWarriorExplorer1 from '../images/cards/camp/MercenaryWarriorExplorer1.jpg'
import MercenaryWarriorBlacksmith from '../images/cards/camp/MercenaryWarriorBlacksmith.jpg'
import MercenaryHunterExplorer from '../images/cards/camp/MercenaryHunterExplorer.jpg'
import MercenaryHunterMiner from '../images/cards/camp/MercenaryHunterMiner.jpg'
import MercenaryBlacksmithMiner from '../images/cards/camp/MercenaryBlacksmithMiner.jpg'
import MercenaryWarrior9Explorer1 from '../images/cards/camp/MercenaryWarrior9Explorer1.jpg'
import MercenaryHunterBlacksmith from '../images/cards/camp/MercenaryHunterBlacksmith.jpg'
import MercenaryWarriorMiner from '../images/cards/camp/MercenaryWarriorMiner.jpg'
import MercenaryBlacksmithExplorer from '../images/cards/camp/MercenaryBlacksmithExplorer.jpg'
import MercenaryWarriorHunter from '../images/cards/camp/MercenaryWarriorHunter.jpg'
import MercenaryExplorerMiner from '../images/cards/camp/MercenaryExplorerMiner.jpg'
import MercenaryWarrior9Explorer2 from '../images/cards/camp/MercenaryWarrior9Explorer2.jpg'
import FafnirBaleygr from '../images/cards/camp/FafnirBaleygr.jpg'
import Draupnir from '../images/cards/camp/Draupnir.jpg'
import Vegvisir from '../images/cards/camp/Vegvisir.jpg'
import Svalinn from '../images/cards/camp/Svalinn.jpg'
import Megingjord from '../images/cards/camp/Megingjord.jpg'
import Vidofnir from '../images/cards/camp/Vidofnir.jpg'
import Brisingamens from '../images/cards/camp/Brisingamens.jpg'
import Mjollnir from '../images/cards/camp/Mjollnir.jpg'
import Hofud from '../images/cards/camp/Hofud.jpg'
import Hrafnsmerki from '../images/cards/camp/Hrafnsmerki.jpg'
import Jarnglofi from '../images/cards/camp/Jarnglofi.jpg'
import Gjallarhorn from '../images/cards/camp/Gjallarhorn.jpg'
import Gymir from '../images/cards/mythology/Gymir.jpg'
import Surt from '../images/cards/mythology/Surt.jpg'
import Thrivaldi from '../images/cards/mythology/Thrivaldi.jpg'
import Skymir from '../images/cards/mythology/Skymir.jpg'
import Hrungnir from '../images/cards/mythology/Hrungnir.jpg'
import Durathor from '../images/cards/mythology/Durathor.jpg'
import Garm from '../images/cards/mythology/Garm.jpg'
import Hreasvelg from '../images/cards/mythology/Hreasvelg.jpg'
import Nidhogg from '../images/cards/mythology/Nidhogg.jpg'
import Ratatosk from '../images/cards/mythology/Ratatosk.jpg'
import Freya from '../images/cards/mythology/Freya.jpg'
import Loki from '../images/cards/mythology/Loki.jpg'
import Frigg from '../images/cards/mythology/Frigg.jpg'
import Odin from '../images/cards/mythology/Odin.jpg'
import Thor from '../images/cards/mythology/Thor.jpg'
import Svafa from '../images/cards/mythology/Svafa.jpg'
import Olrun from '../images/cards/mythology/Olrun.jpg'
import Hildr from '../images/cards/mythology/Hildr.jpg'
import Brynhildr from '../images/cards/mythology/Brynhildr.jpg'
import Sigrdrifa from '../images/cards/mythology/Sigrdrifa.jpg'
import OlwynDouble from '../images/cards/heroes/OlwynDouble.jpg'
import Gullinbursti from '../images/cards/mythology/Gullinbursti.jpg'
import Camp1Back from '../images/cards/camp/back1.jpg'
import Camp2Back from '../images/cards/camp/back2.jpg'
import MythologyBack from '../images/cards/mythology/back.jpg'

const thingvellirImages = {
  [Card.Andumia]: Andumia,
  [Card.Holda]: Holda,
  [Card.Khrad]: Khrad,
  [Card.Jarika]: Jarika,
  [Card.Olwyn]: Olwyn,
  [Card.Zolkur]: Zolkur,
  [Card.MercenaryWarriorExplorer1]: MercenaryWarriorExplorer1,
  [Card.MercenaryWarriorBlacksmith]: MercenaryWarriorBlacksmith,
  [Card.MercenaryHunterExplorer]: MercenaryHunterExplorer,
  [Card.MercenaryHunterMiner]: MercenaryHunterMiner,
  [Card.MercenaryBlacksmithMiner]: MercenaryBlacksmithMiner,
  [Card.MercenaryWarrior9Explorer1]: MercenaryWarrior9Explorer1,
  [Card.MercenaryHunterBlacksmith]: MercenaryHunterBlacksmith,
  [Card.MercenaryWarriorMiner]: MercenaryWarriorMiner,
  [Card.MercenaryBlacksmithExplorer]: MercenaryBlacksmithExplorer,
  [Card.MercenaryWarriorHunter]: MercenaryWarriorHunter,
  [Card.MercenaryExplorerMiner]: MercenaryExplorerMiner,
  [Card.MercenaryWarrior9Explorer2]: MercenaryWarrior9Explorer2,
  [Card.FafnirBaleygr]: FafnirBaleygr,
  [Card.Draupnir]: Draupnir,
  [Card.Vegvisir]: Vegvisir,
  [Card.Svalinn]: Svalinn,
  [Card.Megingjord]: Megingjord,
  [Card.Vidofnir]: Vidofnir,
  [Card.Brisingamens]: Brisingamens,
  [Card.Mjollnir]: Mjollnir,
  [Card.Hofud]: Hofud,
  [Card.Hrafnsmerki]: Hrafnsmerki,
  [Card.Jarnglofi]: Jarnglofi,
  [Card.Gjallarhorn]: Gjallarhorn,
  [Card.OlwynDouble]: OlwynDouble
}

const idavollImages = {
  [Card.Gymir]: Gymir,
  [Card.Surt]: Surt,
  [Card.Thrivaldi]: Thrivaldi,
  [Card.Skymir]: Skymir,
  [Card.Hrungnir]: Hrungnir,
  [Card.Durathor]: Durathor,
  [Card.Garm]: Garm,
  [Card.Hreasvelg]: Hreasvelg,
  [Card.Nidhogg]: Nidhogg,
  [Card.Ratatosk]: Ratatosk,
  [Card.Freya]: Freya,
  [Card.Loki]: Loki,
  [Card.Frigg]: Frigg,
  [Card.Odin]: Odin,
  [Card.Thor]: Thor,
  [Card.Svafa]: Svafa,
  [Card.Olrun]: Olrun,
  [Card.Hildr]: Hildr,
  [Card.Brynhildr]: Brynhildr,
  [Card.Sigrdrifa]: Sigrdrifa,
  [Card.Gullinbursti]: Gullinbursti
}

/** The cards of Thingvellir and Idavoll */
export const expansionImages = { ...thingvellirImages, ...idavollImages }

export const expansionBacks = {
  [CardDeck.Camp1]: Camp1Back,
  [CardDeck.Camp2]: Camp2Back,
  [CardDeck.Mythology]: MythologyBack
}

/** The pictures this game does not need. The expansions are unknown while it is loading */
export const getUnusedImages = (game?: MaterialGame): string[] => [
  ...(game?.memory[Memory.Thingvellir] ? [] : [...Object.values(thingvellirImages), Camp1Back, Camp2Back]),
  ...(game?.memory[Memory.Idavoll] ? [] : [...Object.values(idavollImages), MythologyBack])
]
