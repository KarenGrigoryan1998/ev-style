#!/usr/bin/env node
/**
 * npm run scenes → hero scenes for the animated (WebGL) header:
 *   public/images/scenes/<id>-960.webp, -1600.webp   the picture
 *   public/images/scenes/<id>-depth.webp             green = the car (light sweep), red = also the products (no smoke over them)
 *
 * Only needed when you change the artwork. `car` outlines and light positions (src/config/scenes.ts) are in % of the crop.
 */
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { SOURCE } from './media.config.mjs'

const OUT = path.resolve('public/images/scenes')
const POSTS = path.join(SOURCE, '02 Content', 'Posts')

const SCENES = {
  studio: {
    file: 'cover_facebook_2026-11.png',
    crop: { left: 1268, top: 0, width: 1997, height: 1248 },
    // Dark empty space added on the left/top so the car isn't cut by the fade behind the headline
    pad: { left: 160, top: 100 },
    horizon: 64,
    near: [
      '2.5,57 4,50 13.5,45 15,42 20,36 27,34.5 38,34.5 46,36 50,42 51.8,47 51.8,62 51,69.5 46.5,68 37,68 35,76 30,75 25,72 13,73 6,73 4,69 2.5,66',
    ],
    props: ['60,39 66,39 68,50 67.5,64 63,66 56,62 56,58 59,57 60,48', '70.4,52 72,45 76.4,42 81,45 82.4,52 81,59 76.4,63 72,59', '84.5,46 91,46 91,50 96,50.5 91.5,61.5 87,57'],
  },
  garage: {
    file: 'Deepal hidden features 1.jpg',
    crop: { left: 0, top: 850, width: 1817, height: 1136 },
    horizon: 60,
    near: [
      '8.5,45 9,40 12.5,36 17,28 25,24.5 32,23.3 50,23.8 58,26 67,34 70,35 71,38.5 82,41 88,45 91,50 91.7,69 88,73 86,78 80,79.5 75,77 56,77 55,82 50,84.5 45,80 43,74 20,70 18,76 12,75.5 10,69 8.5,62',
    ],
    props: [],
  },
  winter: {
    file: 'slide_1.png',
    quality: 62, // very detailed picture and the first one to load
    crop: { left: 0, top: 900, width: 1856, height: 1160 },
    horizon: 58,
    near: [
      '17,47 18,43 22,38 27,32 33,28 42,27.5 57,29 62,32 69,39 71,43 80,47 85,55 85.5,74 83,79 80,84 74,83.5 70,81 46,80 44,86 41,89 38,87 35,76 24,74 23,78 19,77 17,68',
    ],
    props: [],
  },
}

/** Faint brand name on the floor, so screenshots of the header are signed too */
const mark = (w) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.round(w / 1.6)}"><text x="52%" y="90%" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="${w * 0.032}" letter-spacing="${w * 0.002}" fill="#fff" fill-opacity=".3">EVStyle Armenia</text></svg>`)

fs.mkdirSync(OUT, { recursive: true })
for (const [id, s] of Object.entries(SCENES)) {
  const src = path.join(POSTS, s.file)
  if (!fs.existsSync(src)) {
    console.warn('  ⚠ missing', src, '— keeping the current files')
    continue
  }
  const pad = { left: 0, top: 0, ...s.pad }
  const W = s.crop.width + pad.left
  const H = s.crop.height + pad.top
  const picture = await sharp(src).extract(s.crop).extend({ ...pad, extendWith: 'copy' }).removeAlpha().png().toBuffer()
  for (const w of [960, 1600]) {
    await sharp(picture).resize(w, Math.round(w / 1.6), { fit: 'fill' }).composite([{ input: mark(w) }]).webp({ quality: s.quality ?? 82, effort: 6 }).toFile(path.join(OUT, `${id}-${w}.webp`))
  }
  const poly = (points, fill) =>
    `<polygon fill="${fill}" points="${points
      .split(' ')
      .map((p) => p.split(',').map(Number))
      .map(([x, y]) => `${(((x / 100) * s.crop.width + pad.left) / W) * 480},${(((y / 100) * s.crop.height + pad.top) / H) * 300}`)
      .join(' ')}"/>`
  const hy = (((s.horizon / 100) * s.crop.height + pad.top) / H) * 300
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300">
    <defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#280000"/><stop offset="1" stop-color="#ff0000"/></linearGradient></defs>
    <rect width="480" height="300" fill="#280000"/><rect y="${hy}" width="480" height="${300 - hy}" fill="url(#f)"/>
    ${s.props.map((p) => poly(p, '#ff0000')).join('')}${s.near.map((p) => poly(p, '#a0ff00')).join('')}</svg>`
  await sharp(Buffer.from(svg)).blur(3).removeAlpha().webp({ quality: 90 }).toFile(path.join(OUT, `${id}-depth.webp`))
  console.log('✓ scene', id)
}
