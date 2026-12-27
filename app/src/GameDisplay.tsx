import { pointerWithin } from '@dnd-kit/core'
import { css, Global } from '@emotion/react'
import { DevToolsHub, GameTable, usePlayers } from '@gamepark/react-game'
import { ArmyColumns } from './table/ArmyColumns'
import { ArmyTitle } from './table/ArmyTitle'
import { BackToMyArmy } from './table/BackToMyArmy'
import { TakeCardButtons } from './table/TakeCardButtons'
import { FlightShield } from './table/FlightShield'
import { LastBidsButton } from './table/LastBidsButton'
import { PlayerPanels } from './table/PlayerPanels'
import { Candlelight } from './table/Candlelight'
import { PouchLabel } from './table/PouchLabel'
import { LiveLog } from './log/LiveLog'
import { Stage } from './table/stage/Stage'
import { Taverns } from './table/Taverns'
import { useNoNativeZoom } from './table/useNoNativeZoom'
import { useTable } from './table/useTable'
import { ViewButtons } from './table/ViewButtons'

const margin = { top: 7, left: 0, right: 0, bottom: 0 }
const maxZoom = 2.5
/**
 * How much larger than it is first seen the table is drawn. An iPhone only stretches this drawing when the table is zoomed: it is blurred
 * without it. But it takes the memory of the larger size all the time, and the other browsers draw again what is zoomed
 */
const drawnScale = window.matchMedia('(pointer: coarse)').matches ? 1.5 : 1

export const GameDisplay = () => {
  const players = usePlayers()
  return players.length ? <Table /> : null
}

const Table = () => {
  const { places } = useTable()
  const { yMin, yMax } = places.table
  const tableFontSize = (drawnScale * (100 - margin.top)) / (yMax - yMin)
  useNoNativeZoom()
  return (
    <>
      <GameTable {...places.table} collisionAlgorithm={pointerWithin} margin={margin} zoom maxZoom={maxZoom} tableFontSize={tableFontSize}>
        <Candlelight />
        <Taverns />
        <Stage />
        <LiveLog />
        <FlightShield />
        <PouchLabel />
        <LastBidsButton />
        <ArmyTitle />
        <ArmyColumns />
        <TakeCardButtons />
        <PlayerPanels />
        <ViewButtons />
        <BackToMyArmy />
        {process.env.NODE_ENV === 'development' && <DevToolsHub />}
      </GameTable>
      <Global styles={style} />
    </>
  )
}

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
`
