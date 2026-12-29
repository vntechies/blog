// Tells Bing and other IndexNow search engines which pages changed.
//   node scripts/indexnow.mjs --since <commit>   pages changed since a commit
//   node scripts/indexnow.mjs --all              every page in the live sitemap
// Add --dry-run to print the list without sending it.
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const HOST = 'vntechies.dev'
const SITE = `https://${HOST}`
// IndexNow keys are public: search engines read the same value from public/<key>.txt.
const KEY = '10ae22e0833be88f78c50587376a014e'

export const parseSitemap = (xml) =>
  // Prettier can break a long <loc> tag across lines, so allow spaces inside it.
  [...xml.matchAll(/<loc\s*>\s*([^<\s]+)\s*<\/loc\s*>/g)].map((match) => match[1])

export const fileToUrl = (file) => {
  const match = file.match(
    /^(?:data\/((?:blog|courses|series|docs|authors)\/.+)\.mdx?|pages\/(.+)\.(?:js|tsx))$/
  )
  if (!match) return null
  const route = (match[1] || match[2]).replace(/(^|\/)index$/, '')
  return route ? `${SITE}/${route}` : SITE
}

const changedFiles = (since) =>
  execFileSync('git', ['diff', '--name-only', '--diff-filter=AMR', '-z', since, 'HEAD'], {
    encoding: 'utf8',
  })
    .split('\0')
    .filter(Boolean)

const main = async () => {
  const args = process.argv.slice(2)
  const since = args.includes('--since') ? args[args.indexOf('--since') + 1] : null
  if (!since && !args.includes('--all')) throw new Error('Use --since <commit> or --all')

  const sitemap = await fetch(`${SITE}/sitemap.xml`)
  if (!sitemap.ok) throw new Error(`Sitemap returned ${sitemap.status}`)
  const live = parseSitemap(await sitemap.text())
  if (!live.length) throw new Error('No pages found in the sitemap')

  // Only send pages in the live sitemap, which leaves out drafts and noindex pages.
  const changed = since && new Set(changedFiles(since).map(fileToUrl))
  const urlList = changed ? live.filter((url) => changed.has(url.replace(/\/$/, ''))) : live
  console.log(`${urlList.length} page(s) to submit`)
  urlList.forEach((url) => console.log(url))
  if (!urlList.length || args.includes('--dry-run')) return

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  })
  // 200: accepted. 202: accepted, key check still pending.
  if (![200, 202].includes(response.status)) {
    throw new Error(`IndexNow returned ${response.status}: ${await response.text()}`)
  }
  console.log(`IndexNow accepted the list (${response.status})`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
