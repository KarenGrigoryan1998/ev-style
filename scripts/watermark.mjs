#!/usr/bin/env node
/**
 * npm run watermark → puts a transparent "EVStyle Armenia" across the centre of every product and gallery photo.
 * Runs automatically at the end of `npm run import-media`.
 *
 * Safe to run again: stamped files are remembered (by content hash) in scripts/watermarked.json, so nothing is stamped twice.
 * The ad-catalogue / link-preview image (public/images/share/<id>.jpg) is saved from the clean photo first —
 * Meta and TikTok may reject catalogue pictures with a watermark.
 */
import sharp from 'sharp'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const IMAGES = path.resolve('public/images')
const MANIFEST = path.resolve('scripts/watermarked.json')
const TEXT = 'EVStyle Armenia'

const hash = (buf) => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16)
const walk = (dir) =>
  !fs.existsSync(dir)
    ? []
    : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.webp') ? [path.join(dir, e.name)] : []))

/** White letters with a soft dark edge: readable on white studio shots and on dark interiors */
const mark = (w, h) => {
  const size = Math.round(Math.min(w, h) * 0.094)
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <text x="50%" y="50%" dy=".35em" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="${size}"
      letter-spacing="${size * 0.02}" fill="#fff" fill-opacity=".38" stroke="#000" stroke-opacity=".22" stroke-width="${Math.max(1, size * 0.035)}" paint-order="stroke">${TEXT}</text></svg>`)
}

export async function watermarkAll() {
  const old = new Set(fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : [])
  const seen = new Set()
  let stamped = 0
  const one = async (file) => {
    const input = fs.readFileSync(file)
    const h = hash(input)
    if (old.has(h)) return void seen.add(h)
    const share = file.match(/products[\\/]([^\\/]+)[\\/]1-1440\.webp$/)
    if (share) {
      fs.mkdirSync(path.join(IMAGES, 'share'), { recursive: true })
      await sharp(input).resize(1200, 1200, { fit: 'cover' }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(IMAGES, 'share', `${share[1]}.jpg`))
    }
    const { width, height } = await sharp(input).metadata()
    const out = await sharp(input).composite([{ input: mark(width, height) }]).webp({ quality: 82, effort: 4 }).toBuffer()
    seen.add(hash(out))
    // Remembered before the photo is replaced, so an interrupted run can't cause a double stamp
    fs.writeFileSync(MANIFEST, JSON.stringify([...new Set([...old, ...seen])]) + '\n')
    fs.writeFileSync(file, out)
    stamped++
  }
  const queue = [...walk(path.join(IMAGES, 'products')), ...walk(path.join(IMAGES, 'gallery'))].sort()
  // A few at a time: fast without hogging the computer
  await Promise.all(Array.from({ length: 4 }, async () => { for (let f; (f = queue.shift()); ) await one(f) }))
  fs.writeFileSync(MANIFEST, JSON.stringify([...seen].sort(), null, 0) + '\n')
  console.log(`✓ watermark: ${stamped} photo(s) stamped, ${seen.size - stamped} already done`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await watermarkAll()
