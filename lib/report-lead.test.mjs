// node --test lib/report-lead.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  validateReportForm,
  mergeTouch,
  buildReportPayload,
  submitReportLead,
  withUtm,
} from './report-lead.js'

const form = { email: ' a@example.com ', level: 'Senior', track: 'AI', consent: false }

test('email, level and track are required; the rest is optional', () => {
  assert.deepEqual(Object.keys(validateReportForm({})), ['email', 'level', 'track'])
  assert.deepEqual(validateReportForm(form), {})
  assert.ok(validateReportForm({ ...form, email: 'a@b' }).email)
})

test('the first campaign of the visit is kept across pages', () => {
  const first = mergeTouch(null, {
    search: '?utm_source=test&utm_medium=m&x=1',
    pathname: '/blog/a',
    referrer: 'https://facebook.com/',
  })
  const later = mergeTouch(first, { search: '?utm_source=other', pathname: '/bao-cao' })
  assert.deepEqual(later, first)
  assert.deepEqual(first.utm, { utm_source: 'test', utm_medium: 'm' })
  assert.equal(first.landingPage, '/blog/a')
})

test('a visit that began without UTM takes the first UTM it sees', () => {
  const first = mergeTouch(null, { pathname: '/' })
  const later = mergeTouch(first, { search: '?utm_source=zalo', pathname: '/blog/a' })
  assert.deepEqual(later.utm, { utm_source: 'zalo' })
  assert.equal(later.landingPage, '/')
})

test('the payload carries the remembered campaign', () => {
  const touch = { utm: { utm_source: 'test', utm_content: 'L1' }, referrer: 'r', landingPage: '/x' }
  const payload = buildReportPayload(form, { formName: 'bao_cao_it_2026', page: '/p', touch })
  assert.equal(payload.email, 'a@example.com')
  assert.equal(payload.utm_source, 'test')
  assert.equal(payload.utm_content, 'L1')
  assert.equal(payload.utm_medium, '')
  assert.equal(payload.referrer, 'r')
  assert.equal(payload.landing_page, '/x')
})

test('submit reports failure for a missing, broken or slow endpoint', async () => {
  const payload = {}
  assert.equal(await submitReportLead({ url: '', payload }), 'failed')
  const reply = (ok, body) => async () => ({ ok, json: async () => body })
  assert.equal(
    await submitReportLead({ url: 'u', payload, fetchImpl: reply(true, { ok: true }) }),
    'ok'
  )
  assert.equal(
    await submitReportLead({ url: 'u', payload, fetchImpl: reply(true, { ok: false }) }),
    'failed'
  )
  assert.equal(await submitReportLead({ url: 'u', payload, fetchImpl: reply(false, {}) }), 'failed')
  const never = () => new Promise(() => {})
  assert.equal(
    await submitReportLead({ url: 'u', payload, fetchImpl: never, timeoutMs: 10 }),
    'failed'
  )
})

test('redirects keep the current UTM, else the remembered one', () => {
  const touch = { utm: { utm_source: 'first' } }
  assert.equal(withUtm('/a', '?utm_source=now&q=1', touch), '/a?utm_source=now')
  assert.equal(withUtm('/a', '', touch), '/a?utm_source=first')
  assert.equal(withUtm('/a', '', null), '/a')
})

test('the lead endpoint is set without any env var, and an env var still wins', async () => {
  const key = 'NEXT_PUBLIC_REPORT_LEAD_URL'
  const saved = process.env[key]
  try {
    delete process.env[key]
    const bare = await import('../data/itReport2026.js?bare')
    assert.match(
      bare.default.leadEndpoint,
      /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/
    )
    process.env[key] = 'https://example.com/override'
    const set = await import('../data/itReport2026.js?override')
    assert.equal(set.default.leadEndpoint, 'https://example.com/override')
  } finally {
    if (saved === undefined) delete process.env[key]
    else process.env[key] = saved
  }
})

test('the download page sends report_download, never the name GA4 sends by itself', () => {
  const page = new URL('../pages/bao-cao/thi-truong-it-2026/tai-ve.js', import.meta.url)
  const source = readFileSync(page, 'utf8')
  assert.match(source, /trackCourseEvent\('report_download', \{\s+file_name: [^}]+report_version: /)
  assert.doesNotMatch(source, /trackCourseEvent\('file_download'/)
})
