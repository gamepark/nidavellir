import { FC } from 'react'

/** A hand that points down, carved like the letters of the game */
export const HandIcon: FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <g transform="rotate(180 12 12)">
      <path d="M8 3 10 1 12 3V9L14 8 16 10 18 9.4 19.6 11.4 21.4 11.4 22 13V18L19.5 21V23H9.5V20.5L3 14.5 3.4 12.4 5.4 12 8 14Z" fill="currentColor" />
      <path d="M12 9V13.5M16 10V13.8M19.6 11.4V14" stroke="#0009" strokeWidth="0.9" fill="none" />
    </g>
  </svg>
)
