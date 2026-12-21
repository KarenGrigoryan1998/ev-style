#!/usr/bin/env node
/**
 * Validates the pre-rendered site for basic on-page SEO, after `npm run build`.
 *
 *   npm run build && npm run check-seo
 *
 * For every page in dist/ (every language):
 *  - <title> present, 1–60 characters
 *  - <meta name="description"> present, 1–155 characters
 *  - <link rel="canonical"> present and absolute
 *  - hreflang alternates for hy / en / ru / x-default
 *  - exactly one <h1>
 *  - every <script type="application/ld+json"> block parses and has the fields its @type needs
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')

if (!fs.existsSync(dist)) {
  console.error('dist/ not found — run "npm run build" first.')
  process.exit(1)
}

const LANGS = ['hy', 'en', 'ru']
const REQUIRED_HREFLANGS = [...LANGS, 'x-default']

/** schema.org fields this script checks per @type — not exhaustive, just "did we forget something obvious" */
const REQUIRED_FIELDS = {
  AutoPartsStore: ['name', 'url', 'telephone', 'address'],
  Product: ['name', 'description', 'image', 'url'],
  BreadcrumbList: ['itemListElement'],
  FAQPage: ['mainEntity'],
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name)
    return d.isDirectory() ? walk(p) : d.name === 'index.html' ? [p] : []
  })
}

const pages = walk(dist).filter((f) => path.basename(f) === 'index.html')

const errors = []
const err = (file, msg) => errors.push(`${path.relative(dist, file)}: ${msg}`)

for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8')

  // react-helmet-async puts its own data-rh="true" before the real attributes, so attribute order
  // isn't fixed — match the whole tag first, then pull the attribute we want out of it.
  const attr = (tag, name) => tag?.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
  const tagsWithAttr = (re) => [...html.matchAll(re)].map((m) => m[0])
  // Length limits are about visible characters, not HTML-escaped byte length (e.g. "won't" → won&#x27;t)
  const decode = (s) => s?.replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1]?.trim())
  if (!title) err(file, 'missing <title>')
  else if (title.length > 60) err(file, `<title> is ${title.length} chars (max 60): "${title}"`)

  const descTag = tagsWithAttr(/<meta\b[^>]*>/g).find((t) => attr(t, 'name') === 'description')
  const description = decode(attr(descTag, 'content'))
  if (!description) err(file, 'missing <meta name="description">')
  else if (description.length > 155) err(file, `description is ${description.length} chars (max 155)`)

  const canonicalTag = tagsWithAttr(/<link\b[^>]*>/g).find((t) => attr(t, 'rel') === 'canonical')
  const canonical = attr(canonicalTag, 'href')
  if (!canonical) err(file, 'missing <link rel="canonical">')
  else if (!canonical.startsWith('http')) err(file, `canonical is not absolute: "${canonical}"`)

  const hreflangs = tagsWithAttr(/<link\b[^>]*>/g)
    .filter((t) => attr(t, 'rel') === 'alternate')
    .map((t) => attr(t, 'hreflang'))
  for (const l of REQUIRED_HREFLANGS) if (!hreflangs.includes(l)) err(file, `missing hreflang="${l}"`)

  const h1Count = (html.match(/<h1[\s>]/g) ?? []).length
  if (h1Count !== 1) err(file, `expected exactly one <h1>, found ${h1Count}`)

  const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
  // every pre-rendered page should carry at least one JSON-LD block (Product, AutoPartsStore, BreadcrumbList, ...)
  if (ldBlocks.length === 0) err(file, 'no JSON-LD found')
  for (const [, raw] of ldBlocks) {
    let obj
    try {
      obj = JSON.parse(raw)
    } catch (e) {
      err(file, `invalid JSON-LD: ${e.message}`)
      continue
    }
    const required = REQUIRED_FIELDS[obj['@type']]
    if (required) for (const f of required) if (obj[f] === undefined) err(file, `${obj['@type']} JSON-LD missing "${f}"`)
  }
}

if (errors.length) {
  for (const e of errors) console.error('  ✗', e)
  console.error(`\n✗ ${errors.length} problem(s) across ${pages.length} pages — fix them and rebuild.`)
  process.exit(1)
}
console.log(`✓ SEO OK — checked ${pages.length} pre-rendered pages`)
