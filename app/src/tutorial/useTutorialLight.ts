import { css } from '@emotion/react'
import { DwarfType } from '@gamepark/nidavellir/cards/DwarfType'
import { LocationType } from '@gamepark/nidavellir/material/LocationType'
import { MaterialType } from '@gamepark/nidavellir/material/MaterialType'
import { PlayerBoardSpace } from '@gamepark/nidavellir/material/PlayerBoardSpace'
import { Tavern, taverns } from '@gamepark/nidavellir/material/Tavern'
import { PlayerId } from '@gamepark/nidavellir/player/Player'
import { MaterialFocus, useFocusContext } from '@gamepark/react-game'
import { MaterialItem } from '@gamepark/rules-api'
import { getMe, getOpenTavern, isTableCovered, TableContext } from '../locator/TableLayout'
import { useTable } from '../table/useTable'

export type TutorialLight = {
  /** The tables of the taverns */
  boards: Tavern[]
  signs: Tavern[]
  columns: DwarfType[]
  /** The other player, when the step shows what belongs to them */
  opponent?: PlayerId
  hasQueue: boolean
  hasTray: boolean
  hasPouch: boolean
  hasGrades: boolean
}

/**
 * The framework lights the pieces a step of the tutorial shows, and darkens the others. What the game draws around the pieces follows them:
 * the column where a card lies, the sign of a coin... Nothing is chosen step by step. Undefined when everything is lit
 */
export const useTutorialLight = (): TutorialLight | undefined => {
  const { focus } = useFocusContext()
  const { context } = useTable()
  return focus?.highlight && !isTableCovered(context) ? getLight(focus, context) : undefined
}

const getLight = ({ materials, locations }: MaterialFocus, context: TableContext): TutorialLight => {
  const { rules } = context
  const items = materials.flatMap((material) => material.getItems().map((item: MaterialItem) => ({ ...item.location, material: material.type })))
  const coins = items.filter(({ material }) => material === MaterialType.Coin)
  const isLit = (type: LocationType, id?: number) => locations.some((location) => location.type === type && (location.id === undefined || location.id === id))
  // A card or a coin among others is lit alone
  const isWhole = (type: LocationType, all: number, id?: number) => all > 0 && items.filter((item) => item.type === type && item.id === id).length === all
  const boards = taverns.filter(
    (id) => isLit(LocationType.Tavern, id) || isWhole(LocationType.Tavern, rules.material(MaterialType.Card).location(LocationType.Tavern).locationId(id).length, id)
  )
  const isBid = (space: number) => coins.some(({ type, id }) => type === LocationType.PlayerBoard && id === space)
  const isPouch = (space: number) => isBid(space) || isLit(LocationType.PlayerBoard, space)
  const grades = locations.filter(({ type }) => type === LocationType.Grade).map(({ parent }) => rules.material(MaterialType.Card).getItem(parent!).location.id as DwarfType)
  const owners = items.filter(({ type }) => type !== LocationType.Tavern).map(({ player }) => player as PlayerId | undefined)
  return {
    boards,
    signs: taverns.filter((id) => boards.includes(id) || isPouch(id)),
    columns: [
      ...grades,
      ...locations.filter(({ type }) => type === LocationType.Army).map(({ id }) => id as DwarfType),
      ...items.filter(({ type }) => type === LocationType.Army).map(({ id }) => id as DwarfType)
    ],
    opponent: owners.length && owners.every((owner) => owner === owners[0]) && owners[0] !== getMe(context) ? owners[0] : undefined,
    hasQueue: isBid(getOpenTavern(context) ?? 0),
    hasTray: isWhole(LocationType.Hand, rules.material(MaterialType.Coin).location(LocationType.Hand).player(getMe(context)).length),
    hasPouch: isPouch(PlayerBoardSpace.Pouch1) || isPouch(PlayerBoardSpace.Pouch2),
    hasGrades: grades.length > 0
  }
}

/** Above the signs, under the pieces */
export const veilDepth = 0.22

/** What the game draws on the table comes above the veil, with its own shape. The transform is already taken by its place */
export const litCss = css`
  translate: 0 0 ${veilDepth + 0.01}em;
`

/** What is above the pieces is also above the veil */
export const unlitCss = css`
  filter: brightness(0.5);
`
