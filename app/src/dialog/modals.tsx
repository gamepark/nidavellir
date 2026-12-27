import { css } from '@emotion/react'
import { ComponentType, FC } from 'react'
import { Modal } from '../locator/Modal'
import { ArmiesDialog } from '../score/ArmiesDialog'
import { DiscardDialog } from './DiscardDialog'
import { DistinctionsDialog } from './DistinctionsDialog'
import { InHelp } from './GameDialog'
import { HeroesDialog } from './HeroesDialog'
import { ExpansionsDialog } from './NoveltiesDialog'

/** The dialog is the one of the helps: the window only brings its content (see GameDialog), at its own size (see theme.dialog) */
const inHelp =
  (Window: FC<{ close: () => void }>): FC<{ close: () => void }> =>
  ({ close }) => (
    <InHelp.Provider value={true}>
      <div data-window css={windowCss}>
        <Window close={close} />
      </div>
    </InHelp.Provider>
  )

const windowCss = css`
  max-width: inherit;
  max-height: inherit;
`

/** The windows of the game are helps of the framework, displayed by their ids: see openModal */
export const modals: Record<Modal, ComponentType<{ close: () => void }>> = {
  [Modal.Heroes]: inHelp(HeroesDialog),
  [Modal.Distinctions]: inHelp(DistinctionsDialog),
  [Modal.Discard]: inHelp(DiscardDialog),
  [Modal.Expansions]: inHelp(ExpansionsDialog),
  [Modal.Armies]: inHelp(ArmiesDialog)
}
