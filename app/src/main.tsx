import { NidavellirOptionsSpecV2 } from '@gamepark/nidavellir/NidavellirOptions'
import { NidavellirRules } from '@gamepark/nidavellir/NidavellirRules'
import { NidavellirSetup } from '@gamepark/nidavellir/NidavellirSetup'
import { GameProvider } from '@gamepark/react-game'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { nidavellirAnimations } from './animation/NidavellirAnimation'
import App from './App'
import { modals } from './dialog/modals'
import { Locators } from './locator/Locators'
import { NidavellirViews } from './locator/tableState'
import { NidavellirLog } from './log/NidavellirLog'
import { material } from './material/Material'
import { NidavellirScoring } from './score/NidavellirScoring'
import { theme } from './theme/theme'
import { Tutorial } from './tutorial/Tutorial'
import { ai } from './tutorial/TutorialAi'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider
      game="nidavellir"
      Rules={NidavellirRules}
      optionsSpec={NidavellirOptionsSpecV2}
      GameSetup={NidavellirSetup}
      material={material}
      locators={Locators}
      tutorial={new Tutorial()}
      views={new NidavellirViews()}
      rulesHelp={modals}
      animations={nidavellirAnimations}
      ai={ai}
      theme={theme}
      logs={new NidavellirLog()}
      scoring={new NidavellirScoring()}
      orientation="any"
    >
      <App />
    </GameProvider>
  </StrictMode>
)
