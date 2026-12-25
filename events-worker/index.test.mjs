import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './index.mjs'

const originalFetch = globalThis.fetch
const originalNow = Date.now
const payload = { eventId: 'dea-workshop-2026-12-30', name: 'An', email: ' AN@EXAMPLE.COM ', phone: '0901234567', requestId: '11111111-1111-4111-8111-111111111111', turnstileToken: 'token' }
const env = { REGISTRATION_LIMITER: { limit: async () => ({ success: true }) }, TURNSTILE_SECRET: 'secret', SHEET_RECEIVER_URL: 'https://receiver.example', SHEET_RECEIVER_SECRET: 'secret' }
function request(body = payload, origin = 'https://vntechies.dev') { return new Request('https://vntechies.dev/api/events/register', { method: 'POST', headers: { origin, 'content-type': 'application/json', 'CF-Connecting-IP': '192.0.2.1' }, body: JSON.stringify(body) }) }
test('registration validation and durable receipt', async (t) => {
  Date.now = () => Date.parse('2026-12-25T00:00:00Z')
  t.after(() => { globalThis.fetch = originalFetch; Date.now = originalNow })
  let written
  globalThis.fetch = async (url, options) => {
    if (String(url).includes('siteverify')) return Response.json({ success: true, hostname: 'vntechies.dev' })
    written = JSON.parse(options.body)
    return Response.json({ ok: true })
  }
  assert.equal((await worker.fetch(request(payload, 'https://evil.example'), env)).status, 403)
  assert.equal((await worker.fetch(request({ ...payload, email: '' }), env)).status, 400)
  assert.equal((await worker.fetch(request({ ...payload, phone: '=1+1' }), env)).status, 400)
  assert.equal((await worker.fetch(request(), { ...env, REGISTRATION_LIMITER: { limit: async () => ({ success: false }) } })).status, 429)
  assert.equal((await worker.fetch(request(), env)).status, 200)
  assert.equal(written.email, 'an@example.com')
  assert.equal(written.phone, '0901234567')
  globalThis.fetch = async (url) => String(url).includes('siteverify') ? Response.json({ success: false }) : Response.json({ ok: true })
  assert.equal((await worker.fetch(request(), env)).status, 400)
  globalThis.fetch = async (url) => String(url).includes('siteverify') ? Response.json({ success: true, hostname: 'vntechies.dev' }) : Response.json({ ok: false })
  assert.equal((await worker.fetch(request(), env)).status, 502)
  Date.now = () => Date.parse('2026-12-30T13:00:00Z')
  assert.equal((await worker.fetch(request(), env)).status, 400)
})
