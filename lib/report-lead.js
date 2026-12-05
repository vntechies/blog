// Client logic for the report lead funnel. No imports, so `node --test` can load it.

export const LEVELS = [
  'Sinh viên/Fresher',
  'Junior 1–3 năm',
  'Mid 3–6 năm',
  'Senior',
  'Lead/Manager',
]
export const TRACKS = ['Cloud/AWS', 'DevOps', 'Data', 'AI', 'Chưa rõ']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
const TOUCH_KEY = 'vnt:first-touch'
const REGISTERED_KEY = 'vnt:bao-cao-it-2026:registered'

// Used when the browser refuses storage, so the flow still works within one visit.
let registeredInMemory = false
let touchInMemory = null

export function validateReportForm(form = {}) {
  const errors = {}
  const email = (form.email || '').trim()
  if (!email) errors.email = 'Vui lòng nhập email'
  else if (!EMAIL_RE.test(email)) errors.email = 'Email chưa đúng định dạng'
  if (!LEVELS.includes(form.level)) errors.level = 'Vui lòng chọn cấp độ'
  if (!TRACKS.includes(form.track)) errors.track = 'Vui lòng chọn hướng quan tâm'
  return errors
}

export function pickUtm(search = '') {
  const params = new URLSearchParams(search)
  const utm = {}
  UTM_KEYS.forEach((key) => {
    const value = params.get(key)
    if (value) utm[key] = value
  })
  return utm
}

// First touch wins. A visit that started without UTM picks up the first UTM seen later.
export function mergeTouch(stored, { search = '', pathname = '', referrer = '' } = {}) {
  const utm = pickUtm(search)
  if (!stored) return { utm, referrer, landingPage: pathname }
  if (Object.keys(stored.utm || {}).length === 0) return { ...stored, utm }
  return stored
}

function readTouch() {
  try {
    const raw = window.sessionStorage.getItem(TOUCH_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // storage unavailable or corrupt: fall through to memory
  }
  return touchInMemory
}

export function captureFirstTouch() {
  if (typeof window === 'undefined') return null
  const touch = mergeTouch(readTouch(), {
    search: window.location.search,
    pathname: window.location.pathname,
    referrer: document.referrer,
  })
  touchInMemory = touch
  try {
    window.sessionStorage.setItem(TOUCH_KEY, JSON.stringify(touch))
  } catch {
    // memory copy is enough for client-side navigation
  }
  return touch
}

export function buildReportPayload(form, { formName, page, touch }) {
  const utm = (touch && touch.utm) || {}
  return {
    form_name: formName,
    email: (form.email || '').trim(),
    level: form.level || '',
    track: form.track || '',
    name: (form.name || '').trim(),
    zalo: (form.zalo || '').trim(),
    consent: form.consent === true,
    website: form.website || '',
    page: page || '',
    utm_source: utm.utm_source || '',
    utm_medium: utm.utm_medium || '',
    utm_campaign: utm.utm_campaign || '',
    utm_content: utm.utm_content || '',
    referrer: (touch && touch.referrer) || '',
    landing_page: (touch && touch.landingPage) || '',
  }
}

export async function submitReportLead({
  url,
  payload,
  fetchImpl = typeof fetch === 'function' ? fetch : undefined,
  timeoutMs = 15000,
}) {
  if (!url || typeof fetchImpl !== 'function') return 'failed'

  const controller = typeof AbortController === 'function' ? new AbortController() : null
  let timer
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => {
      if (controller) controller.abort()
      resolve('failed')
    }, timeoutMs)
  })

  const request = (async () => {
    try {
      // text/plain keeps this a "simple" request: Apps Script cannot answer a preflight.
      const response = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      })
      if (!response || !response.ok) return 'failed'
      const data = await response.json()
      return data && data.ok === true ? 'ok' : 'failed'
    } catch {
      return 'failed'
    }
  })()

  try {
    return await Promise.race([request, timeout])
  } finally {
    clearTimeout(timer)
  }
}

export function markRegistered() {
  registeredInMemory = true
  try {
    window.localStorage.setItem(REGISTERED_KEY, '1')
  } catch {
    // memory flag covers this visit
  }
}

export function isRegistered() {
  if (registeredInMemory) return true
  try {
    return window.localStorage.getItem(REGISTERED_KEY) === '1'
  } catch {
    return false
  }
}

// Carries the visitor's campaign across the funnel's redirects: the current URL's
// UTM if it has any, otherwise the one remembered from the first page of the visit.
export function withUtm(path, search = '', touch = null) {
  let utm = pickUtm(search)
  if (Object.keys(utm).length === 0) utm = (touch && touch.utm) || {}
  const query = new URLSearchParams(utm).toString()
  return query ? `${path}?${query}` : path
}
