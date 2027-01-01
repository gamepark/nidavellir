import { css } from '@emotion/react'
import { Children, FC, PropsWithChildren, useEffect, useRef, useState } from 'react'

/** What can be played from a help dialog: always in sight at the bottom, however long the text above is */
export const HelpActions: FC<PropsWithChildren> = ({ children }) => {
  const end = useRef<HTMLDivElement>(null)
  const [isOverText, setOverText] = useState(false)
  const isEmpty = !Children.toArray(children).length

  // The end of the dialog is out of sight: the text scrolls behind the buttons
  useEffect(() => {
    if (!end.current) return
    const observer = new IntersectionObserver(([entry]) => setOverText(!entry.isIntersecting))
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [isEmpty])

  if (isEmpty) return null
  return (
    <>
      <div css={[actionsCss, isOverText && overTextCss]}>{children}</div>
      <div ref={end} css={endCss} />
    </>
  )
}

/** The buttons all have the size of the largest: on one line, or by pairs on a vertical screen, where the last one of an odd number is centered */
const actionsCss = css`
  position: sticky;
  bottom: 0;
  z-index: 1;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 14em);
  justify-content: center;
  gap: 0.5em;
  margin-top: 0.8em;
  padding: 0.6em 0;

  > button {
    justify-content: center;
    white-space: nowrap;
  }

  /* The three taverns and the pouch: their names hold on one line by pairs */
  &:has(> button:nth-child(4):last-child) {
    grid-auto-flow: row;
    grid-template-columns: repeat(2, minmax(0, 14em));
  }

  @media (orientation: portrait) {
    grid-auto-flow: row;
    grid-auto-rows: 1fr;
    &,
    &:has(> button:nth-child(4):last-child) {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    > button {
      grid-column: span 2;
      gap: 0.35em;
      padding-inline: 0.7em;

      &:last-child:nth-child(odd) {
        grid-column: 2 / span 2;
      }

      &:only-child {
        grid-column: 1 / -1;
        justify-self: center;
        min-width: 50%;
      }
    }
  }
`

/** Fades the text above, and hides it in the margin below */
const overTextCss = css`
  background: #1b202c;
  box-shadow:
    0 -0.6em 0.6em #1b202c,
    0 0.7em 0 #1b202c;
`

const endCss = css`
  height: 1px;
`
