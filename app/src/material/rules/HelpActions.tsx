import { css } from '@emotion/react'
import { Children, FC, PropsWithChildren } from 'react'

/** What can be played from a help dialog: always in sight at the bottom, however long the text above is */
export const HelpActions: FC<PropsWithChildren> = ({ children }) => {
  if (!Children.toArray(children).length) return null
  return <div css={actionsCss}>{children}</div>
}

const actionsCss = css`
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5em;
  margin-top: 0.8em;
  padding: 0.6em 0;
  background: #242a31;
  /* Fades the text that scrolls above, and hides it in the margin below */
  box-shadow:
    0 -0.6em 0.6em #242a31,
    0 0.7em 0 #242a31;

  > button {
    flex: 1 1 8em;
    justify-content: center;
    max-width: 14em;
  }
`
