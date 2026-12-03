#!/usr/bin/env node

// Reuse the day-23 artwork and replace only the numeric day label.
// Example: node scripts/generate-devops-v2-thumbnails.cjs 24 25 26 27
// Pass --force explicitly to replace a thumbnail. No AI or network calls.
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')

const root = path.resolve(__dirname, '..')
const outputDir = path.join(root, 'public/static/images/ogps')
const template = path.join(outputDir, '90daysofdevopsv2d23.png')
const atlas = path.join(__dirname, 'assets/devops-v2-digits.png')
const force = process.argv.includes('--force')
const args = process.argv.slice(2).filter((arg) => arg !== '--force')

async function main() {
  if (
    !args.length ||
    args.some((arg) => !/^[1-9]\d?$/.test(arg) || Number(arg) > 90 || Number(arg) === 23)
  ) {
    throw new Error('Supply day numbers 1–90, except template day 23; optionally --force.')
  }

  const metadata = await sharp(template).metadata()
  if (metadata.width !== 1200 || metadata.height !== 630) {
    throw new Error('Expected the original day-23 template at 1200×630.')
  }
  const { data } = await sharp(template).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const background = { r: data[0], g: data[1], b: data[2], alpha: 1 }
  const clear = await sharp({ create: { width: 48, height: 30, channels: 4, background } })
    .png()
    .toBuffer()

  for (const day of [...new Set(args.map(Number))]) {
    const destination = path.join(outputDir, `90daysofdevopsv2d${day}.png`)
    const layers = [{ input: clear, left: 625, top: 346 }]
    for (const [index, digit] of [...String(day)].entries()) {
      const input = await sharp(atlas)
        .extract({ left: Number(digit) * 15, top: 0, width: 15, height: 28 })
        .png()
        .toBuffer()
      layers.push({ input, left: 629 + index * 15, top: 346 })
    }
    const png = await sharp(template).composite(layers).png().toBuffer()
    // 'wx' refuses an existing file unless replacement was explicitly requested.
    await fs.writeFile(destination, png, { flag: force ? 'w' : 'wx' })
    console.log(`Day ${day}: ${path.relative(root, destination)} (1200×630)`)
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
