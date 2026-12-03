#!/usr/bin/env node

// Renders a 1200×630 profile card for every mentor in data/authors: the page's OG image,
// and a short CV a mentor can download and share. Text comes from the same frontmatter
// the profile page reads (highlights, certifications, startYear, studentCount), so the
// card and the page never disagree.
//
//   npm run og:authors               # every mentor
//   npm run og:authors -- mau sophie # only these
//
// Uses the satori + resvg build that ships inside Next (next/dist/compiled/@vercel/og), so
// it needs no extra dependency and makes no network call. Re-run after editing a mentor,
// and once a year: years of experience are computed from startYear.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import {
  authorOgImagePath,
  cardStats,
  normalizeCertifications,
  profileStats,
} from '../lib/author-profile.mjs'

const require = createRequire(import.meta.url)
const matter = require('gray-matter')
const sharp = require('sharp')
const { ansi } = require('../lib/gruvbox-palette.js')

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { ImageResponse } = await import(
  path.join(root, 'node_modules/next/dist/compiled/@vercel/og/index.node.js')
)

const WIDTH = 1200
const HEIGHT = 630
const PHOTO = 296

// gruvbox-dark-hard, as in css/tailwind.css
const C = {
  bg: '#1d2021',
  surface: '#282828',
  line: '#3c3836',
  lineStrong: '#504945',
  fg: '#ebdbb2',
  prose: '#d5c4a1',
  muted: '#bdae93',
  subtle: '#a89984',
  accent: '#fe8019',
}

// Satori takes React-shaped objects; this keeps the script free of JSX and React
const h = (type, style, ...children) => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.flat().filter(Boolean) },
})
const text = (style, value) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children: value },
})
const img = (src, style) => ({ type: 'img', props: { src, style } })

// Vietnamese text is set in Inter: each Inter 4.x file covers Latin and Vietnamese whole.
// JetBrains Mono ships only as disjoint subsets, and satori picks one font per word, so a
// word like "đoàn" (latin-ext + latin) would fall through to another face. Mono is kept
// for ASCII "system" text: brand, file name, eyebrow, certificate chips, URL.
async function loadFonts() {
  const file = (pkg, name) =>
    fs.readFile(path.join(root, 'node_modules/@fontsource', pkg, 'files', name))
  const fonts = []
  for (const weight of [500, 700, 800]) {
    fonts.push({
      name: 'Inter',
      weight,
      data: await file('inter', `inter-vietnamese-${weight}-normal.woff`),
    })
  }
  for (const weight of [400, 500, 700]) {
    fonts.push({
      name: `JBM${weight}`,
      weight,
      data: await file('jetbrains-mono', `jetbrains-mono-latin-${weight}-normal.woff`),
    })
  }
  return fonts.map((font) => ({ style: 'normal', ...font }))
}

// Mono only when every character is in the JetBrains Mono Latin subset
const monoSafe = (value) => /^[\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018-\u201D]*$/.test(value)
const mono = (weight) => ({ fontFamily: `JBM${weight}` })
const sans = (weight) => ({ fontFamily: 'Inter', fontWeight: weight })

const dataUri = (buffer, mime) => `data:${mime};base64,${buffer.toString('base64')}`

// Drawn rather than typed: the font subsets have no U+2713, and a missing glyph makes the
// renderer try to fetch a fallback font over the network.
const CHECK = dataUri(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="${C.accent}" stroke-width="2.4" stroke-linecap="square"/></svg>`
  ),
  'image/svg+xml'
)

// Square crop for the photo. avatarCrop ({ x, y, size } as fractions of the source)
// frames a small face in a wide shot; otherwise centre-crop.
async function loadAvatar(avatar, crop) {
  const file = path.join(root, 'public', avatar)
  let image = sharp(file).rotate()
  if (crop) {
    const { width, height } = await sharp(file).metadata()
    const side = Math.round(crop.size * Math.min(width, height))
    image = image.extract({
      left: Math.round(crop.x * width),
      top: Math.round(crop.y * height),
      width: side,
      height: side,
    })
  }
  const buffer = await image
    .resize(PHOTO * 2, PHOTO * 2, { fit: 'cover' })
    .jpeg({ quality: 88 })
    .toBuffer()
  return dataUri(buffer, 'image/jpeg')
}

function nameSize(name) {
  const length = [...name].length
  if (length <= 14) return 64
  if (length <= 18) return 58
  if (length <= 22) return 50
  return 44
}

// Certificates shown as chips: technical exams only, strongest first, skipping any the
// highlights already spell out.
// Chips stop at one row, leaving room for the "+N khác" chip when some are left out.
// Mono at 16px measures ~9.6px a character; padding, border and gap add ~36px a chip.
const CHIP_ROW = 720
const chipWidth = (label) => label.length * 9.6 + 36
const moreLabel = (count) => `+${count} khác`

function cardCertifications(certs, said) {
  const technical = certs.filter((c) => c.kind === 'technical')
  const unsaid = technical.filter((c) => !said.includes(c.short.toLowerCase()))
  const chips = []
  let used = 0
  for (const cert of unsaid.slice(0, 3)) {
    const left = unsaid.length - chips.length - 1
    const reserve = left > 0 ? chipWidth(moreLabel(left)) : 0
    if (used + chipWidth(cert.short) + reserve > CHIP_ROW) break
    used += chipWidth(cert.short)
    chips.push(cert)
  }
  return { chips, more: unsaid.length - chips.length }
}

function Card({ author, slug, photo, logo }) {
  const role = `${author.occupation || ''} ${author.company || ''}`
  // A highlight the job title already states would say the same thing twice
  const highlights = (author.highlights || [])
    .filter((item) => !role.toLowerCase().includes(item.toLowerCase()))
    .slice(0, 3)
  const certs = normalizeCertifications(author.certifications)
  const stats = cardStats(profileStats({ ...author, certifications: certs }))
  const { chips, more } = cardCertifications(certs, `${role} ${highlights.join(' ')}`.toLowerCase())
  const fileName = path.basename(author.avatar)

  return h(
    'div',
    {
      width: WIDTH,
      height: HEIGHT,
      flexDirection: 'column',
      backgroundColor: C.bg,
      // Faint dot grid, like the site background (satori rejects `circle at <pos>`)
      backgroundImage: 'radial-gradient(circle, rgba(235,219,178,0.12) 1.5px, transparent 1.5px)',
      backgroundSize: '24px 24px',
      ...sans(500),
      color: C.fg,
    },
    // The 16 terminal colours, as across the top of every page
    h(
      'div',
      { height: 8, width: '100%' },
      ansi.map((color) => h('div', { flex: 1, height: 8, backgroundColor: color }))
    ),
    h(
      'div',
      { flex: 1, flexDirection: 'column', padding: '36px 56px 40px' },
      // Header: brand left, the profile's address right
      h(
        'div',
        { alignItems: 'center' },
        img(logo, { width: 34, height: 34 }),
        text({ marginLeft: 12, fontSize: 24, fontFamily: 'JBM700', color: C.fg }, 'VNTechies')
      ),
      // Photo in a terminal window, and the person beside it
      h(
        'div',
        { marginTop: 34, alignItems: 'flex-start' },
        h(
          'div',
          {
            flexDirection: 'column',
            width: PHOTO + 2,
            border: `1px solid ${C.lineStrong}`,
            backgroundColor: C.surface,
            boxShadow: `10px 10px 0 0 ${C.accent}`,
          },
          h(
            'div',
            {
              height: 32,
              alignItems: 'center',
              padding: '0 12px',
              borderBottom: `1px solid ${C.line}`,
            },
            [ansi[9], ansi[11], ansi[10]].map((color) =>
              h('div', {
                width: 11,
                height: 11,
                borderRadius: 11,
                backgroundColor: color,
                marginRight: 7,
              })
            ),
            text(
              {
                flex: 1,
                justifyContent: 'center',
                marginRight: 54,
                fontSize: 14,
                color: C.subtle,
                ...mono(400),
              },
              fileName
            )
          ),
          img(photo, { width: PHOTO, height: PHOTO, objectFit: 'cover' })
        ),
        h(
          'div',
          { flex: 1, flexDirection: 'column', marginLeft: 56, minWidth: 0 },
          h(
            'div',
            {
              alignItems: 'center',
              fontSize: 16,
              fontFamily: 'JBM700',
              letterSpacing: 3,
              color: C.subtle,
            },
            text({ color: C.accent, marginRight: 10, letterSpacing: 0 }, '//'),
            'MENTOR · VNTECHIES'
          ),
          text(
            {
              marginTop: 10,
              fontFamily: 'Inter',
              fontWeight: 800,
              fontSize: nameSize(author.name),
              letterSpacing: -1.5,
              lineHeight: 1.08,
              color: C.fg,
            },
            author.name
          ),
          h(
            'div',
            {
              marginTop: 10,
              flexWrap: 'wrap',
              fontSize: role.length > 48 ? 20 : 22,
              lineHeight: 1.35,
              color: C.muted,
              ...(monoSafe(role) ? mono(500) : sans(500)),
            },
            // The gap sits after the title, so a wrapped "@ company" starts flush left
            text({ marginRight: 12 }, author.occupation),
            author.company && text({ color: C.accent }, `@ ${author.company}`)
          ),
          highlights.length > 0 &&
            h(
              'div',
              { flexDirection: 'column', marginTop: 18 },
              highlights.map((item) =>
                h(
                  'div',
                  {
                    alignItems: 'flex-start',
                    marginTop: 6,
                    fontSize: 21,
                    lineHeight: 1.4,
                    color: C.prose,
                    ...sans(500),
                  },
                  img(CHECK, { width: 18, height: 18, marginTop: 5, marginRight: 12 }),
                  item
                )
              )
            ),
          chips.length > 0 &&
            h(
              'div',
              { flexWrap: 'wrap', marginTop: 20 },
              chips.map((cert) =>
                text(
                  {
                    marginRight: 10,
                    marginBottom: 8,
                    padding: '5px 12px',
                    border: `1px solid ${cert.rank <= 1 ? C.accent : C.lineStrong}`,
                    color: cert.rank <= 1 ? C.accent : C.fg,
                    fontSize: 16,
                    fontFamily: 'JBM700',
                  },
                  cert.short
                )
              ),
              more > 0 &&
                text(
                  {
                    padding: '5px 12px',
                    marginBottom: 8,
                    border: `1px solid ${C.line}`,
                    color: C.subtle,
                    fontSize: 16,
                    fontFamily: 'JBM700',
                  },
                  moreLabel(more)
                )
            )
        )
      ),
      // Numbers that make the case under a rule, and where the full profile lives
      h(
        'div',
        {
          marginTop: 'auto',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          borderTop: `1px solid ${C.line}`,
          paddingTop: 18,
        },
        h(
          'div',
          {},
          stats.map((stat, index) =>
            h(
              'div',
              {
                flexDirection: 'column',
                paddingLeft: index === 0 ? 0 : 32,
                paddingRight: 32,
                borderLeft: index === 0 ? 'none' : `1px solid ${C.line}`,
              },
              text(
                {
                  fontFamily: 'Inter',
                  fontWeight: 800,
                  fontSize: 40,
                  lineHeight: 1.1,
                  color: C.accent,
                },
                stat.value
              ),
              text(
                {
                  marginTop: 4,
                  fontSize: 13,
                  ...sans(700),
                  letterSpacing: 1.5,
                  color: C.subtle,
                },
                stat.label.toUpperCase()
              )
            )
          )
        ),
        text(
          { fontSize: 18, color: C.subtle, paddingBottom: 2, ...mono(400) },
          `vntechies.dev/authors/${slug}`
        )
      )
    )
  )
}

async function countPosts() {
  const counts = {}
  const walk = async (dir) => {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) await walk(full)
      else if (/\.mdx?$/.test(entry.name)) {
        const { data } = matter(await fs.readFile(full, 'utf8'))
        if (data.draft === true) continue
        for (const slug of data.authors || ['default']) counts[slug] = (counts[slug] || 0) + 1
      }
    }
  }
  await walk(path.join(root, 'data/blog'))
  return counts
}

async function main() {
  const only = process.argv.slice(2)
  const authorsDir = path.join(root, 'data/authors')
  const outputDir = path.join(root, 'public', path.dirname(authorOgImagePath('x')))
  await fs.mkdir(outputDir, { recursive: true })

  const [fonts, posts, logoBuffer] = await Promise.all([
    loadFonts(),
    countPosts(),
    sharp(path.join(root, 'public/static/images/logo.png')).resize(68, 68).png().toBuffer(),
  ])
  const logo = dataUri(logoBuffer, 'image/png')

  const files = (await fs.readdir(authorsDir)).filter((f) => /\.mdx?$/.test(f)).sort()
  let rendered = 0
  for (const file of files) {
    const slug = file.replace(/\.mdx?$/, '')
    const { data } = matter(await fs.readFile(path.join(authorsDir, file), 'utf8'))
    if (!data.isMentor || (only.length && !only.includes(slug))) continue

    const author = { ...data, postCount: posts[slug] || 0 }
    const photo = await loadAvatar(author.avatar, author.avatarCrop)
    const response = new ImageResponse(Card({ author, slug, photo, logo }), {
      width: WIDTH,
      height: HEIGHT,
      fonts,
    })
    const png = await sharp(Buffer.from(await response.arrayBuffer()))
      .png({ compressionLevel: 9, effort: 10 })
      .toBuffer()
    const destination = path.join(root, 'public', authorOgImagePath(slug))
    await fs.writeFile(destination, png)
    rendered += 1
    console.log(
      `${slug}: ${path.relative(root, destination)} (${Math.round(png.length / 1024)} KB)`
    )
  }

  if (!rendered) {
    throw new Error(only.length ? `No mentor matches: ${only.join(', ')}` : 'No mentors found')
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
