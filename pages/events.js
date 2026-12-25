import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
import events from '@/data/events.json'

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

export default function Events() {
  const [selected, setSelected] = useState(events[0]?.id || '')
  const [values, setValues] = useState({ name: '', email: '', phone: '' })
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(null)
  const [ready, setReady] = useState(false)
  const widget = useRef(null)
  const widgetId = useRef(null)
  const event = events.find((item) => item.id === selected)
  const open = event && event.open && now !== null && now < Date.parse(event.startsAt)
  useEffect(() => {
    setNow(Date.now())
  }, [])
  useEffect(() => {
    if (!ready || !siteKey || !widget.current || widgetId.current !== null) return
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: siteKey,
      callback: setToken,
      'expired-callback': () => setToken(''),
      'error-callback': () => setToken(''),
    })
    return () => {
      window.turnstile?.remove(widgetId.current)
      widgetId.current = null
    }
  }, [ready])
  async function submit(e) {
    e.preventDefault()
    if (!token || !open) return
    setBusy(true)
    setMessage('')
    const key = `vnt-event-${selected}-${values.email.trim().toLowerCase()}`
    let requestId = sessionStorage.getItem(key)
    if (!requestId) {
      requestId = crypto.randomUUID()
      sessionStorage.setItem(key, requestId)
    }
    const params = new URLSearchParams(window.location.search)
    const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
      .map((k) => (params.has(k) ? `${k}=${params.get(k)}` : ''))
      .filter(Boolean)
      .join('&')
    try {
      const response = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...values,
          eventId: selected,
          requestId,
          turnstileToken: token,
          utm,
        }),
      })
      const result = await response.json()
      if (!response.ok || !result.ok)
        throw new Error(result.error || 'Chưa xác nhận được đăng ký. Vui lòng thử lại.')
      sessionStorage.removeItem(key)
      setValues({ name: '', email: '', phone: '' })
      setMessage('Đăng ký thành công! VNTechies sẽ liên hệ với bạn.')
    } catch (error) {
      setMessage(error.message || 'Chưa xác nhận được đăng ký. Vui lòng thử lại.')
    } finally {
      setBusy(false)
      setToken('')
      if (widgetId.current !== null) window.turnstile.reset(widgetId.current)
    }
  }
  return (
    <>
      <PageSEO
        title="Sự kiện | VNTechies"
        description="Đăng ký workshop và sự kiện của VNTechies."
      />
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
      />
      <div className="mx-auto max-w-4xl space-y-8 pb-12">
        <header>
          <span className="page-eyebrow">VNTechies / events</span>
          <h1 className="page-heading">Sự kiện & workshop</h1>
          <p className="page-lead">Gặp gỡ cộng đồng và học cùng VNTechies.</p>
        </header>
        <div className="grid gap-6 md:grid-cols-2">
          <section className="surface-panel space-y-4 p-5 sm:p-7" aria-label="Sự kiện">
            <p className="text-sm font-bold text-brand">{'// SỰ KIỆN'}</p>
            {events.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelected(item.id)}
                aria-pressed={selected === item.id}
                className={`block w-full border p-4 text-left ${
                  selected === item.id ? 'border-brand' : 'border-line'
                }`}
              >
                <strong className="block text-lg">{item.title}</strong>
                <span className="mt-2 block text-sm text-fg-muted">{item.displayTime}</span>
                <span className="mt-2 block text-sm">{item.description}</span>
              </button>
            ))}
            {event?.benefits?.length > 0 && (
              <div className="border-t border-line pt-5">
                <h2 className="text-base font-bold">Quyền lợi dành cho người tham gia workshop</h2>
                <ul className="mt-4 space-y-3">
                  {event.benefits.map((benefit) => (
                    <li key={benefit} className="flex gap-3 text-sm text-fg-prose">
                      <span aria-hidden="true" className="font-bold text-brand">
                        →
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <section className="surface-panel p-5 sm:p-7">
            <h2 className="text-xl font-bold">Đăng ký tham gia</h2>
            <p className="mt-2 text-sm text-fg-muted">
              Để lại thông tin để VNTechies liên hệ và gửi hướng dẫn tham gia.
            </p>
            {now !== null && !open && (
              <p className="mt-4" role="status">
                Sự kiện này đã đóng đăng ký.
              </p>
            )}
            {!siteKey && (
              <p className="mt-4" role="status">
                Đăng ký đang được chuẩn bị. Vui lòng quay lại sau.
              </p>
            )}
            <form onSubmit={submit} className="mt-5 space-y-4">
              {[
                ['name', 'Họ và tên', 'text'],
                ['email', 'Email', 'email'],
                ['phone', 'Số điện thoại', 'tel'],
              ].map(([key, label, type]) => (
                <label className="block text-sm font-bold" key={key}>
                  {label}
                  <input
                    required
                    maxLength={key === 'email' ? 254 : key === 'phone' ? 40 : 120}
                    type={type}
                    value={values[key]}
                    onChange={(e) => setValues({ ...values, [key]: e.target.value })}
                    className="mt-2 block w-full border border-line-control bg-surface px-3 py-2 text-fg"
                  />
                </label>
              ))}
              <div ref={widget} />
              <p className="text-xs text-fg-muted">
                Thông tin được dùng để liên hệ về sự kiện và chăm sóc học viên; bất kỳ ai có liên
                kết tới bảng đăng ký đều có thể xem. Xem{' '}
                <Link className="text-brand underline" href="/docs/privacy">
                  chính sách bảo mật
                </Link>
                .
              </p>
              <button
                type="submit"
                disabled={!open || !siteKey || !token || busy}
                className="w-full bg-brand px-4 py-3 font-bold text-brand-on disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? 'Đang gửi…' : 'Đăng ký'}
              </button>
              {message && (
                <p role="status" aria-live="polite" className="text-sm">
                  {message}
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </>
  )
}
