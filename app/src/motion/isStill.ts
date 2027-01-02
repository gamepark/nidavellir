/** The player asked their device for less movement: nothing is missing, but the pieces go straight to their place */
export const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
