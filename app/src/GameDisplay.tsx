import { pointerWithin } from '@dnd-kit/core'
import { css, Global } from '@emotion/react'
import { DevToolsHub, GameTable, usePlayers } from '@gamepark/react-game'
import { ArmyColumns } from './table/ArmyColumns'
import { ArmyTitle } from './table/ArmyTitle'
import { BackToChoice } from './table/BackToChoice'
import { BackToMyArmy } from './table/BackToMyArmy'
import { TakeCardButtons } from './table/TakeCardButtons'
import { ArmyDropBands } from './table/ArmyDropBands'
import { DiscardZone } from './table/DiscardZone'
import { FlightShield } from './table/FlightShield'
import { GemShowcase } from './table/GemShowcase'
import { GiantTokens } from './table/GiantTokens'
import { LastBidsButton } from './table/LastBidsButton'
import { PlaceCardButtons } from './table/PlaceCardButtons'
import { PowerButtons } from './table/PowerButtons'
import { PlayerPanels } from './table/PlayerPanels'
import { Candlelight } from './table/Candlelight'
import { PouchLabel } from './table/PouchLabel'
import { getLandscapeHeight } from './locator/landscapeHeight'
import { isTableCovered } from './locator/TableLayout'
import { LiveLog } from './log/LiveLog'
import { NoveltiesDialog } from './dialog/NoveltiesDialog'
import { Stage } from './dialog/Stage'
import { TavernAnnouncement } from './table/TavernAnnouncement'
import { Taverns } from './table/Taverns'
import { useNoNativeZoom } from './table/useNoNativeZoom'
import { useTable } from './table/useTable'
import { TutorialVeil } from './tutorial/TutorialVeil'
import { ViewButtons } from './table/ViewButtons'
import { WaitingTaverns } from './table/WaitingTaverns'

const margin = { top: 7, left: 0, right: 0, bottom: 0 }
const maxZoom = 2.5
/**
 * How much larger than it is first seen the table is drawn. Safari and Firefox only stretch this drawing when the table is zoomed, and for the
 * pieces their locator enlarges, like the cards of the taverns: they are blurred without it. But it takes the memory of the larger size all the
 * time, which a phone does not have
 */
const drawnScale = window.matchMedia('(pointer: coarse)').matches ? 1.5 : maxZoom

export const GameDisplay = () => {
  const players = usePlayers()
  return players.length ? <Table /> : null
}

const Table = () => {
  const { context, places } = useTable()
  const { yMin, yMax } = places.table
  const tableFontSize = (drawnScale * (100 - margin.top)) / (yMax - yMin)
  useNoNativeZoom()
  return (
    <>
      {/* The framework keeps the places of the pieces until the screen is turned: another height of the horizontal table makes it again */}
      <GameTable key={getLandscapeHeight()} {...places.table} collisionAlgorithm={pointerWithin} margin={margin} zoom maxZoom={maxZoom} tableFontSize={tableFontSize}>
        <Candlelight />
        <Taverns />
        <WaitingTaverns />
        <TutorialVeil />
        <TavernAnnouncement />
        <GemShowcase />
        <Stage />
        <NoveltiesDialog />
        <LiveLog />
        <FlightShield />
        <DiscardZone />
        <ArmyDropBands />
        <div css={isTableCovered(context) ? coveredCss : tableCss}>
          <PouchLabel />
          <LastBidsButton />
          <ArmyTitle />
          <ArmyColumns />
          <TakeCardButtons />
          <PlayerPanels />
          <ViewButtons />
          <BackToMyArmy />
          <BackToChoice />
          <GiantTokens />
          <PlaceCardButtons />
          <PowerButtons />
        </div>
        {process.env.NODE_ENV === 'development' && <DevToolsHub />}
      </GameTable>
      <Global styles={style} />
    </>
  )
}

const tableCss = css`
  display: contents;
`

/** Browsers do not always look at the depth to choose what is touched: what is under an open panel must not take its place */
const coveredCss = css`
  display: contents;
  pointer-events: none;
`

const style = css`
  /* The light and the veil are wider than the screen: unlike hidden, clip never scrolls to them */
  #root {
    overflow: clip;
  }

  @font-face {
    font-family: Norse;
    src: url('/norse/Norse.otf') format('opentype');
  }

  @font-face {
    font-family: Norse;
    font-weight: bold;
    src: url('/norse/NorseBold.otf') format('opentype');
  }

  /* Norse has no Cyrillic letters: they come from another narrow font in capitals */
  @font-face {
    font-family: Norse;
    src: url('/alumni-sans-sc/cyrillic-400.woff2') format('woff2');
    unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
  }

  @font-face {
    font-family: Norse;
    font-weight: bold;
    src: url('/alumni-sans-sc/cyrillic-700.woff2') format('woff2');
    unicode-range: U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116;
  }
`
