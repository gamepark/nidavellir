/** The first name, without the nickname that follows */
export const getHeroName = (name: string) => /<0>(.*?)<\/0>/.exec(name)?.[1] ?? name

export const getHeroNickname = (name: string) => name.replace(/<0>.*?<\/0>/, '').trim()
