// node --test scripts/apps-script/bao-cao-it-2026.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('./bao-cao-it-2026.gs', import.meta.url), 'utf8')
const gs = vm.createContext({})
vm.runInContext(source, gs)

const valid = {
  form_name: 'bao_cao_it_2026',
  email: 'A@Example.com',
  level: 'Mid 3–6 năm',
  track: 'Data',
  name: 'Lan',
  zalo: '0900000000',
  consent: false,
  website: '',
  utm_source: 'test',
  utm_medium: 'test',
  utm_campaign: 'test',
  utm_content: 'L1',
  referrer: 'https://example.com/',
  landing_page: '/blog/thi-truong-it-viet-nam-2026',
}

function fakeDeps(overrides = {}) {
  const log = { rows: [], mails: [], errors: [] }
  const seen = new Set()
  return {
    log,
    deps: {
      appendRow: (row) => log.rows.push(Array.from(row)),
      sendMail: (mail) => log.mails.push(mail),
      logError: (error) => log.errors.push(error),
      isDuplicate: (email) => seen.has(email),
      markSeen: (email) => seen.add(email),
      recordSaved: () => {},
      dailyCountExceeded: () => false,
      notifyTo: 'team@example.org',
      sheetUrl: 'https://sheet.example',
      now: () => new Date(0),
      formatTime: () => '2026-12-06 09:15',
      ...overrides,
    },
  }
}

test('a valid lead writes one row in column order and sends both emails', () => {
  const { deps, log } = fakeDeps()
  assert.equal(gs.handleLead_(valid, deps).ok, true)
  assert.deepEqual(log.rows, [
    [
      '2026-12-06 09:15',
      'a@example.com',
      'Mid 3–6 năm',
      'Data',
      'Lan',
      '0900000000',
      'Không',
      'test',
      'test',
      'test',
      'L1',
      'https://example.com/',
      '/blog/thi-truong-it-viet-nam-2026',
    ],
  ])
  const [report, alert] = log.mails
  assert.equal(report.to, 'a@example.com')
  assert.equal(report.replyTo, 'info@vntechies.dev')
  assert.equal(report.subject, 'Báo cáo Thị trường IT Việt Nam 2026 – VNTechies')
  assert.match(report.body, /thi-truong-it-2026\/tai-ve\?tu=email/)
  assert.match(report.body, /trang 9 và 15/)
  assert.equal(alert.to, 'team@example.org')
})

test('formula-like values are stored as text', () => {
  const { deps, log } = fakeDeps()
  gs.handleLead_(
    { ...valid, name: '=HYPERLINK("x")', zalo: '+84900000000', utm_source: '-1', referrer: '@x' },
    deps
  )
  const row = log.rows[0]
  assert.equal(row[4], '\'=HYPERLINK("x")')
  assert.equal(row[5], "'+84900000000")
  assert.equal(row[7], "'-1")
  assert.equal(row[11], "'@x")
})

test('the same email within the window adds no second row', () => {
  const { deps, log } = fakeDeps()
  gs.handleLead_(valid, deps)
  const second = gs.handleLead_({ ...valid, email: 'a@example.com' }, deps)
  assert.equal(second.duplicate, true)
  assert.equal(log.rows.length, 1)
  assert.equal(log.mails.length, 2)
})

test('invalid input is rejected and nothing is written', () => {
  for (const bad of [
    { email: 'nope' },
    { level: 'x' },
    { track: 'toString' },
    { form_name: 'other' },
  ]) {
    const { deps, log } = fakeDeps()
    assert.equal(gs.handleLead_({ ...valid, ...bad }, deps).ok, false)
    assert.equal(log.rows.length, 0)
  }
})

test('the honeypot is answered ok but ignored', () => {
  const { deps, log } = fakeDeps()
  assert.equal(gs.handleLead_({ ...valid, website: 'spam' }, deps).ok, true)
  assert.equal(log.rows.length, 0)
})

test('a failing mailer still keeps the lead', () => {
  const { deps, log } = fakeDeps({
    sendMail: () => {
      throw new Error('quota')
    },
  })
  assert.equal(gs.handleLead_(valid, deps).ok, true)
  assert.equal(log.rows.length, 1)
  assert.equal(log.errors.length, 2)
})

test('a name that carries a link is not repeated in the email', () => {
  const { deps, log } = fakeDeps()
  gs.handleLead_({ ...valid, name: 'Xem evil.com ngay' }, deps)
  assert.doesNotMatch(log.mails[0].body, /evil/)
})
