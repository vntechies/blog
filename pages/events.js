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
  }, [ready, open])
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
        image={event?.image}
      />
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
      />
      <div className="mx-auto max-w-6xl space-y-8 pb-12">
        <nav aria-label="Điều hướng" className="pt-2 text-xs text-fg-muted">
          <Link href="/" className="hover:text-brand">
            VNTechies
          </Link>
          <span aria-hidden="true"> / </span>
          <span>Sự kiện</span>
        </nav>
        {orderedEvents.length === 0 ? (
          <div className="surface-panel p-6">
            <h1 className="text-2xl font-bold">Sự kiện & workshop</h1>
            <p className="mt-3 text-fg-muted">Chưa có sự kiện để hiển thị. Hãy quay lại sau nhé.</p>
          </div>
        ) : (
          event && (
            <>
              {orderedEvents.length > 1 && (
                <section aria-label="Chọn sự kiện">
                  <h2 className="mb-3 text-xs font-bold uppercase tracking-wide text-brand">
                    {'// Lịch sự kiện'}
                  </h2>
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {orderedEvents.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setSelected(item.id)
                          setMessage('')
                        }}
                        aria-pressed={selected === item.id}
                        className={`min-w-[14rem] border px-4 py-3 text-left text-sm disabled:opacity-60 ${
                          selected === item.id
                            ? 'border-brand bg-brand/5'
                            : 'border-line bg-surface hover:border-brand'
                        }`}
                      >
                        <strong className="block">{item.headline || item.title}</strong>
                        <span className="mt-1 block text-xs text-fg-muted">{item.displayTime}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-8">
                <div className="min-w-0 space-y-6">
                  <header className="space-y-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide">
                      <span className="bg-brand px-3 py-1.5 text-brand-on">
                        {event.type || 'Sự kiện'}
                      </span>
                      {now !== null && (
                        <span className="border border-line px-3 py-1.5 text-fg-muted">
                          {open ? 'Đang mở đăng ký' : 'Đã đóng đăng ký'}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-brand">VNTechies / sự kiện</p>
                      <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">
                        {event.headline || event.title}
                      </h1>
                      <p className="mt-4 max-w-2xl text-base text-fg-prose sm:text-lg">
                        {event.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-4 text-sm">
                      <span>
                        <strong className="text-brand">Thời gian:</strong> {event.displayTime}{' '}
                        (GMT+7)
                      </span>
                      {event.speaker && (
                        <span>
                          <strong className="text-brand">Diễn giả:</strong> {event.speaker}
                          {event.speakerRole && ` · ${event.speakerRole}`}
                        </span>
                      )}
                    </div>
                    <a
                      href="#dang-ky"
                      className="inline-flex items-center justify-center bg-brand px-6 py-3 text-sm font-bold text-brand-on hover:bg-brand-hover"
                    >
                      {now === null
                        ? 'Thông tin đăng ký →'
                        : open
                        ? event.fee === 'Miễn phí'
                          ? 'Đăng ký miễn phí →'
                          : 'Đăng ký tham gia →'
                        : 'Xem thông tin đăng ký →'}
                    </a>
                  </header>
                  {event.benefits?.length > 0 && (
                    <section className="border border-brand bg-brand/5 p-5 sm:p-6">
                      <p className="text-xs font-bold uppercase tracking-wide text-brand">
                        {'// Dành cho người tham gia'}
                      </p>
                      <h2 className="mt-2 text-xl font-bold">Quyền lợi dành cho người tham gia</h2>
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
                    </section>
                  )}
                  {event.image && (
                    <Image
                      src={event.image}
                      alt={event.imageAlt || `Ảnh sự kiện ${event.headline || event.title}`}
                      width={event.imageWidth || 1920}
                      height={event.imageHeight || 1005}
                      className="h-auto w-full border border-line"
                      sizes="(min-width: 1024px) 700px, 100vw"
                      priority
                    />
                  )}
                </div>
                <aside
                  id="dang-ky"
                  className="surface-panel scroll-mt-24 border-t-4 border-t-brand p-5 sm:p-7 lg:sticky lg:top-24"
                  aria-labelledby="registration-title"
                >
                  <p className="text-xs font-bold uppercase text-brand">{'// Giữ liên lạc'}</p>
                  <h2 id="registration-title" className="mt-2 text-xl font-bold">
                    Đăng ký tham gia
                  </h2>
                  {now !== null && !open && (
                    <p className="mt-4 text-sm" role="status">
                      Sự kiện này đã đóng đăng ký.
                    </p>
                  )}
                  {open && (
                    <>
                      <p className="mt-3 text-sm text-fg-muted">
                        Để lại thông tin để VNTechies liên hệ và gửi hướng dẫn tham gia.
                      </p>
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
                          Thông tin được dùng để liên hệ về sự kiện và chăm sóc học viên; bất kỳ ai
                          có liên kết tới bảng đăng ký đều có thể xem. Xem{' '}
                          <Link className="text-brand underline" href="/docs/privacy">
                            chính sách bảo mật
                          </Link>
                          .
                        </p>
                        <button
                          type="submit"
                          disabled={!open || !siteKey || !token || busy}
                          className="w-full bg-brand px-4 py-3 font-bold text-brand-on disabled:cursor-not-allowed disabled:opacity-50 hover:bg-brand-hover"
                        >
                          {busy ? 'Đang gửi…' : 'Đăng ký tham gia'}
                        </button>
                        {message && (
                          <p role="status" aria-live="polite" className="text-sm">
                            {message}
                          </p>
                        )}
                      </form>
                    </>
                  )}
                </aside>
              </div>
              {(event.topics?.length > 0 || event.agenda?.length > 0) && (
                <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-2">
                  {event.topics?.length > 0 && (
                    <section>
                      <p className="text-xs font-bold uppercase text-brand">
                        {'// Nội dung workshop'}
                      </p>
                      <h2 className="mt-2 text-2xl font-bold">Bạn sẽ tìm hiểu gì?</h2>
                      <ul className="mt-5 space-y-3">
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
                      <p className="text-xs font-bold uppercase text-brand">{'// Lịch trình'}</p>
                      <h2 className="mt-2 text-2xl font-bold">Chương trình dự kiến</h2>
                      <p className="mt-2 text-xs text-fg-muted">Giờ Việt Nam · Có thể điều chỉnh</p>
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
                </div>
              )}
            </>
          )
        )}
      </div>
    </>
  )
}
