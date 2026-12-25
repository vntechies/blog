import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import Image from 'next/image'
import { PageSEO } from '@/components/SEO'
import events from '@/data/events.json'

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const orderedEvents = [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))

export default function Events() {
  const [selected, setSelected] = useState(orderedEvents[0]?.id || '')
  const [values, setValues] = useState({ name: '', email: '', phone: '' })
  const [token, setToken] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [now, setNow] = useState(null)
  const [ready, setReady] = useState(false)
  const widget = useRef(null)
  const widgetId = useRef(null)
  const event = orderedEvents.find((item) => item.id === selected)
  const open = event && event.open && now !== null && now < Date.parse(event.startsAt)
  useEffect(() => {
    const currentTime = Date.now()
    setNow(currentTime)
    const nextEvent = orderedEvents.find(
      (item) => item.open && currentTime < Date.parse(item.startsAt)
    )
    if (nextEvent) setSelected(nextEvent.id)
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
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
        title="Sự kiện & workshop | VNTechies"
        description="Khám phá workshop và sự kiện học tập cùng VNTechies."
      />
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
      />
      <div className="mx-auto max-w-6xl space-y-8 pb-12">
        <header className="border-b border-line pb-8">
          <span className="page-eyebrow">VNTechies / events</span>
          <h1 className="page-heading">Sự kiện & workshop</h1>
          <p className="page-lead">
            Gặp gỡ cộng đồng, học hỏi từ người làm thực tế và cùng khám phá công nghệ.
          </p>
        </header>
        {orderedEvents.length === 0 ? (
          <p className="surface-panel p-6">Chưa có sự kiện để hiển thị. Hãy quay lại sau nhé.</p>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-8">
              <section aria-label="Danh sách sự kiện">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-brand">
                    {'// Lịch sự kiện'}
                  </h2>
                  <span className="text-xs text-fg-muted">Giờ Việt Nam (GMT+7)</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {orderedEvents.map((item) => {
                    const isOpen = item.open && now !== null && now < Date.parse(item.startsAt)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setSelected(item.id)
                          setMessage('')
                        }}
                        aria-pressed={selected === item.id}
                        className={`min-w-0 border p-4 text-left transition-colors disabled:opacity-60 ${
                          selected === item.id
                            ? 'border-brand bg-brand/5'
                            : 'border-line bg-surface hover:border-brand'
                        }`}
                      >
                        <span className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                          <span className="text-brand">{item.type || 'Sự kiện'}</span>
                          <span className="text-fg-muted">
                            {now === null ? ' ' : isOpen ? 'Đang mở đăng ký' : 'Đã đóng đăng ký'}
                          </span>
                        </span>
                        <strong className="mt-3 block text-base">
                          {item.headline || item.title}
                        </strong>
                        <span className="mt-2 block text-sm text-fg-muted">{item.displayTime}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
              {event && (
                <article className="space-y-8">
                  {event.image && (
                    <Image
                      src={event.image}
                      alt={event.imageAlt || `Ảnh sự kiện ${event.headline || event.title}`}
                      width={1920}
                      height={1005}
                      className="h-auto w-full border border-line"
                      sizes="(min-width: 1024px) 700px, 100vw"
                    />
                  )}
                  <header className="surface-panel border-l-4 border-l-brand p-5 sm:p-8">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand">
                      {event.type || 'Sự kiện'}
                    </p>
                    <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                      {event.headline || event.title}
                    </h2>
                    <p className="mt-4 max-w-2xl text-fg-prose">{event.description}</p>
                    <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs uppercase text-fg-muted">Thời gian</dt>
                        <dd className="mt-1 text-sm font-semibold">{event.displayTime} (GMT+7)</dd>
                      </div>
                      {event.format && (
                        <div>
                          <dt className="text-xs uppercase text-fg-muted">Tham gia</dt>
                          <dd className="mt-1 text-sm font-semibold">{event.format}</dd>
                        </div>
                      )}
                      {event.speaker && (
                        <div>
                          <dt className="text-xs uppercase text-fg-muted">Diễn giả</dt>
                          <dd className="mt-1 text-sm font-semibold">
                            {event.speaker}
                            {event.speakerRole && (
                              <span className="block font-normal text-fg-muted">
                                {event.speakerRole}
                              </span>
                            )}
                          </dd>
                        </div>
                      )}
                      {event.authors?.length > 0 && (
                        <div className="sm:col-span-2">
                          <dt className="text-xs uppercase text-fg-muted">Tác giả</dt>
                          <dd className="mt-1 text-sm font-semibold">
                            {event.authors.join(' · ')}
                          </dd>
                        </div>
                      )}
                      {event.fee && (
                        <div>
                          <dt className="text-xs uppercase text-fg-muted">Chi phí</dt>
                          <dd className="mt-1 text-sm font-semibold">{event.fee}</dd>
                        </div>
                      )}
                    </dl>
                    <a
                      href="#dang-ky"
                      className="mt-6 inline-flex bg-brand px-5 py-3 text-sm font-bold text-brand-on"
                    >
                      {open ? 'Đăng ký tham gia →' : 'Xem thông tin đăng ký →'}
                    </a>
                  </header>
                  {event.topics?.length > 0 && (
                    <section>
                      <h3 className="text-xl font-bold">Bạn sẽ tìm hiểu gì?</h3>
                      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                        {event.topics.map((topic) => (
                          <li key={topic} className="border border-line bg-surface p-4 text-sm">
                            <span className="mr-2 font-bold text-brand">→</span>
                            {topic}
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {event.agenda?.length > 0 && (
                    <section>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-xl font-bold">Chương trình dự kiến</h3>
                        <span className="text-xs text-fg-muted">
                          Giờ Việt Nam · Có thể điều chỉnh
                        </span>
                      </div>
                      <ol className="mt-4 border-t border-line">
                        {event.agenda.map((entry) => (
                          <li
                            key={`${entry.time}-${entry.title}`}
                            className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 border-b border-line py-4"
                          >
                            <span className="text-sm font-bold text-brand">{entry.time}</span>
                            <div>
                              <strong className="text-sm">{entry.title}</strong>
                              {entry.detail && (
                                <p className="mt-1 text-sm text-fg-muted">{entry.detail}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}
                </article>
              )}
            </div>
            <aside
              id="dang-ky"
              className="surface-panel scroll-mt-24 p-5 sm:p-7 lg:sticky lg:top-24"
              aria-labelledby="registration-title"
            >
              <p className="text-xs font-bold uppercase text-brand">{'// Đăng ký'}</p>
              <h2 id="registration-title" className="mt-2 text-xl font-bold">
                Đăng ký tham gia
              </h2>
              {event && (
                <p className="mt-2 text-sm text-fg-muted">{event.headline || event.title}</p>
              )}
              <p className="mt-3 text-sm text-fg-muted">
                Để lại thông tin để VNTechies liên hệ và gửi hướng dẫn tham gia.
              </p>
              {now !== null && !open && (
                <p className="mt-4 text-sm" role="status">
                  Sự kiện này đã đóng đăng ký.
                </p>
              )}
              {!siteKey && (
                <p className="mt-4 text-sm" role="status">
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
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
