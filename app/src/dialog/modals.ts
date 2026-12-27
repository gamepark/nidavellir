import { ComponentType } from 'react'
import { Modal } from '../locator/Modal'
import { ArmiesDialog } from '../score/ArmiesDialog'
import { DiscardDialog } from './DiscardDialog'
import { DistinctionsDialog } from './DistinctionsDialog'
import { HeroesDialog } from './HeroesDialog'
import { ExpansionsDialog } from './NoveltiesDialog'

export const modals: Record<Modal, ComponentType<{ close: () => void }>> = {
  [Modal.Heroes]: HeroesDialog,
  [Modal.Distinctions]: DistinctionsDialog,
  [Modal.Discard]: DiscardDialog,
  [Modal.Expansions]: ExpansionsDialog,
  [Modal.Armies]: ArmiesDialog
}
