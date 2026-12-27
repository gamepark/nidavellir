import { Memory } from '@gamepark/nidavellir/rules/Memory'
import { ImagesProgress, LoadingScreen, MaterialImageLoader, useGame } from '@gamepark/react-game'
import { MaterialGame } from '@gamepark/rules-api'
import { FC, useState } from 'react'

type LoadingProps = {
  display: boolean
  /** Must not change: the images would be rendered again each time one of them is loaded */
  onImagesLoad: () => void
}

/** The progress stays here: only this screen is rendered while the images load, not the table behind it */
export const Loading: FC<LoadingProps> = ({ display, onImagesLoad }) => {
  const game = useGame<MaterialGame>()
  const [progress, setProgress] = useState<ImagesProgress>()
  return (
    <>
      <LoadingScreen display={display} gameBox={getBoxes(game)} progress={progress} />
      <MaterialImageLoader onImagesLoad={onImagesLoad} onProgress={setProgress} />
    </>
  )
}

/** The boxes of the expansions come beside the one of the game, as soon as it is known */
const getBoxes = (game?: MaterialGame) => [
  '/box-640.png',
  ...(game?.memory[Memory.Thingvellir] ? ['/box-thingvellir.png'] : []),
  ...(game?.memory[Memory.Idavoll] ? ['/box-idavoll.png'] : [])
]
