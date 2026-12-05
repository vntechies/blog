import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import itReport2026 from '@/data/itReport2026'
import { trackCourseEvent } from '@/lib/course-analytics'
import {
  LEVELS,
  TRACKS,
  validateReportForm,
  captureFirstTouch,
  buildReportPayload,
  submitReportLead,
  markRegistered,
  withUtm,
} from '@/lib/report-lead'

const EMPTY_FORM = {
  email: '',
  level: '',
  track: '',
  name: '',
  zalo: '',
  consent: false,
  website: '',
}

const labelClass = 'mb-2 block text-sm font-bold text-fg'
const errorClass = 'mt-1 text-xs font-semibold text-danger'

export default function ReportLeadForm() {
  const router = useRouter()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (event) => {
    const { type, value, checked } = event.target
    setForm((prev) => ({ ...prev, [field]: type === 'checkbox' ? checked : value }))
  }

  const fieldProps = (field) => ({
    id: `report-${field}`,
    name: field,
    value: form[field],
    onChange: set(field),
    className: 'input-field',
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `report-${field}-error` : undefined,
  })

  const errorFor = (field) =>
    errors[field] && (
      <p id={`report-${field}-error`} className={errorClass}>
        {errors[field]}
      </p>
    )

  const handleSubmit = async (event) => {
    event.preventDefault()
    const found = validateReportForm(form)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      document.getElementById(`report-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    const touch = captureFirstTouch()
    const payload = buildReportPayload(form, {
      formName: itReport2026.formName,
      page: window.location.pathname,
      touch,
    })
    const result = await submitReportLead({ url: itReport2026.leadEndpoint, payload })

    // A broken endpoint must never keep the reader from the report.
    if (result === 'ok') {
      trackCourseEvent('generate_lead', {
        form_name: itReport2026.formName,
        level: form.level,
        track: form.track,
      })
    } else {
      trackCourseEvent('lead_submit_fallback', { form_name: itReport2026.formName })
    }
    markRegistered()
    router.push(withUtm(itReport2026.downloadPath, window.location.search, touch))
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-panel surface-panel-lg relative"
      noValidate
      aria-label="Đăng ký nhận báo cáo"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="report-email" className={labelClass}>
            Email *
          </label>
          <input {...fieldProps('email')} type="email" autoComplete="email" required />
          {errorFor('email')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="report-level" className={labelClass}>
            Cấp độ *
          </label>
          <select {...fieldProps('level')} required>
            <option value="">Chọn cấp độ</option>
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          {errorFor('level')}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="report-track" className={labelClass}>
            Hướng quan tâm 12 tháng tới *
          </label>
          <select {...fieldProps('track')} required>
            <option value="">Chọn hướng</option>
            {TRACKS.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
          {errorFor('track')}
        </div>

        <div>
          <label htmlFor="report-name" className={labelClass}>
            Họ tên
          </label>
          <input {...fieldProps('name')} type="text" autoComplete="name" maxLength={100} />
        </div>

        <div>
          <label htmlFor="report-zalo" className={labelClass}>
            Số Zalo
          </label>
          <input
            {...fieldProps('zalo')}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={30}
          />
        </div>
      </div>

      {/* Honeypot: bots fill it, people never see it */}
      <div
        aria-hidden="true"
        className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="report-website">Website</label>
        <input
          id="report-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={set('website')}
        />
      </div>

      <label htmlFor="report-consent" className="mt-5 flex cursor-pointer items-start text-sm">
        <input
          id="report-consent"
          name="consent"
          type="checkbox"
          checked={form.consent}
          onChange={set('consent')}
          className="mr-3 mt-0.5 h-4 w-4 shrink-0 border-line-control text-brand-strong focus:ring-brand-strong"
        />
        <span>
          Đồng ý nhận email/Zalo của VNTechies về lộ trình và lớp học; có thể hủy bất cứ lúc nào
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="action-btn-primary action-btn-lg mt-6 w-full disabled:cursor-wait disabled:opacity-70"
      >
        {submitting ? 'Đang gửi…' : 'Nhận báo cáo →'}
      </button>
      <p className="mt-3 text-xs text-fg-muted">
        Thông tin được xử lý theo{' '}
        <Link href="/docs/privacy" className="font-bold text-brand-strong underline">
          Chính sách bảo mật
        </Link>
        .
      </p>
    </form>
  )
}
