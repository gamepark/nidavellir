import { OptionsSpecV2 } from '@gamepark/rules-api'

/**
 * This is the type of object that the game receives when a new game is started.
 * The expansions can be played one at a time or together, at any number of players.
 */
export type NidavellirOptions = {
  players: number
  thingvellir?: boolean
  idavoll?: boolean
}

/**
 * The option space of nidavellir: structure only.
 *
 * Labels live in the game's presentation document, published beside its translations at
 * `/options/<locale>.json` and keyed by convention. Subscription and competitive gates live in
 * the platform database, so they can change without releasing the game again.
 */
export const NidavellirOptionsSpecV2: OptionsSpecV2 = {
  specVersion: 2,
  players: { min: 2, max: 5 },
  options: {
    thingvellir: { kind: 'boolean' },
    idavoll: { kind: 'boolean' }
  }
}
