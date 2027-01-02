/** The size of a name (in em) that keeps it whole in a width: Norse letters are about half as wide as high */
export const fitName = (name: string, width: number, maxSize: number) => Math.min(maxSize, width / (Math.max(1, name.length) * 0.56))
