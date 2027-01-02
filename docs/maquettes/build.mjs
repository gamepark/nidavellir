// Assembles the mock-up into one HTML file: python3 scene.py art && python3 wood.py art/wood.png && python3 images.py images.json art && node build.mjs <output> images.json
import { readFileSync, writeFileSync } from 'node:fs'
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8')
const font = (f) => readFileSync(new URL(`../../app/public/norse/${f}.otf`, import.meta.url)).toString('base64')
const fonts = `@font-face{font-family:Norse;src:url(data:font/otf;base64,${font('Norse')})}@font-face{font-family:Norse;font-weight:700;src:url(data:font/otf;base64,${font('NorseBold')})}`
const images = readFileSync(process.argv[3] ?? 'images.json', 'utf8')
const page = read('page.html').replace('/*CSS*/', () => fonts + read('maquette.css')).replace('/*IMAGES*/{}', () => images).replace('/*JS*/', () => read('maquette.js'))
  .replace(/\{\{([\w-]+)\}\}/g, (_, n) => JSON.parse(images)[n])
writeFileSync(process.argv[2] ?? 'nidavellir-maquette.html', page)
