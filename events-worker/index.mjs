import events from '../data/events.json' with { type: 'json' }

const ORIGIN = 'https://vntechies.dev'
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })
const clean = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : ''

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/events/register') return json(404, { error: 'Not found' })
    if (request.method !== 'POST') return json(405, { error: 'Method not allowed' })
    if (request.headers.get('Origin') !== ORIGIN) return json(403, { error: 'Invalid origin' })
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return json(415, { error: 'Invalid content type' })
    if (Number(request.headers.get('content-length') || 0) > 8192) return json(413, { error: 'Too large' })
    const ip = request.headers.get('CF-Connecting-IP')
    if (!ip || !env.REGISTRATION_LIMITER || !(await env.REGISTRATION_LIMITER.limit({ key: ip })).success) return json(429, { error: 'Vui lòng thử lại sau.' })
    let body
    try {
      const raw = await request.text()
      if (raw.length > 8192) return json(413, { error: 'Too large' })
      body = JSON.parse(raw)
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('invalid')
    } catch { return json(400, { error: 'Dữ liệu không hợp lệ.' }) }
    const event = events.find((e) => e.id === body.eventId && e.open && Date.now() < Date.parse(e.startsAt))
    const name = clean(body.name, 120), email = clean(body.email, 254).toLowerCase(), phone = clean(body.phone, 40)
    if (!event || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[+\d\s().-]{7,40}$/.test(phone) || !/^[a-f0-9-]{36}$/i.test(body.requestId || '') || !body.turnstileToken) return json(400, { error: 'Vui lòng kiểm tra thông tin hoặc sự kiện đã đóng đăng ký.' })
    if (!env.TURNSTILE_SECRET || !env.SHEET_RECEIVER_URL || !env.SHEET_RECEIVER_SECRET) return json(503, { error: 'Đăng ký tạm thời chưa khả dụng.' })
    try {
      const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: body.turnstileToken, remoteip: ip }) })
      const challenge = await verify.json()
      if (!verify.ok || !challenge.success || challenge.hostname !== 'vntechies.dev') return json(400, { error: 'Xác minh chưa thành công. Vui lòng thử lại.' })
      const result = await fetch(env.SHEET_RECEIVER_URL, { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ secret: env.SHEET_RECEIVER_SECRET, requestId: body.requestId, eventId: event.id, event: event.title, name, email, phone, utm: clean(body.utm, 500) }) })
      const receipt = await result.json()
      if (!result.ok || receipt.ok !== true) throw new Error('write failed')
      return json(200, { ok: true })
    } catch { return json(502, { error: 'Chưa xác nhận được đăng ký. Vui lòng thử lại.' }) }
  },
}
