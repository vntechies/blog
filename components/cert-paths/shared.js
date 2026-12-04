import { useEffect, useState } from 'react'
import Image from 'next/image'
import { LEVELS, UPDATED_AT } from '@/data/awsCertifications'

// The static export is built once and read for weeks, so anything that depends on today
// (beta ended, exam retired, change already happened) is worked out again in the browser.
// The first render uses the data date, so server and client markup match.
export function useToday() {
  const [today, setToday] = useState(UPDATED_AT)
  useEffect(() => {
    const now = new Date()
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    setToday(local.toISOString().slice(0, 10))
  }, [])
  return today
}

const DAY = 86400000
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

export function formatDate(iso, precision = 'day') {
  const [y, m, d] = iso.split('-')
  return precision === 'month' ? `${m}/${y}` : `${d}/${m}/${y}`
}

export const usd = (value) => `$${Number(value).toLocaleString('en-US')}`

export function formatMinutes(total) {
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  if (!hours) return `${minutes} phút`
  return minutes ? `${hours} giờ ${minutes} phút` : `${hours} giờ`
}

// Versions this recent get a "Bản mới" badge
const NEW_FOR_DAYS = 120

export function examStatus(exam, today) {
  if (exam.retires) {
    if (today > exam.retires) {
      return { key: 'retired', label: 'Đã ngừng thi', className: 'tone-danger' }
    }
    return {
      key: 'retiring',
      label: `Thi đến ${formatDate(exam.retires)}`,
      className: 'tone-danger',
    }
  }
  if (exam.beta && (!exam.gaDate || today < exam.gaDate)) {
    return {
      key: 'beta',
      label: 'Beta',
      className: 'border-brand/50 bg-brand/10 text-brand-strong',
    }
  }
  if (exam.since && today >= exam.since && daysBetween(exam.since, today) <= NEW_FOR_DAYS) {
    return { key: 'new', label: 'Bản mới', className: 'tone-success' }
  }
  return null
}

// What a candidate pays today: the beta fee while the beta runs
export function currentPrice(exam, today) {
  const status = examStatus(exam, today)
  return status?.key === 'beta' && exam.betaPrice ? exam.betaPrice : exam.price
}

// Level colours: one Gruvbox hue per level, orange stays the call-to-action colour.
// Kept here, not in data/, because Tailwind only scans components for class names.
export const LEVEL_STYLES = {
  foundational: {
    chip: 'border-green-600/50 bg-green-500/10 text-green-700 dark:border-green-400/50 dark:text-green-400',
    dot: 'bg-green-600 dark:bg-green-400',
  },
  business: {
    chip: 'border-yellow-600/50 bg-yellow-500/10 text-yellow-700 dark:border-yellow-400/50 dark:text-yellow-400',
    dot: 'bg-yellow-600 dark:bg-yellow-400',
  },
  associate: {
    chip: 'border-blue-600/50 bg-blue-500/10 text-blue-700 dark:border-blue-400/50 dark:text-blue-400',
    dot: 'bg-blue-600 dark:bg-blue-400',
  },
  professional: {
    chip: 'border-purple-600/50 bg-purple-500/10 text-purple-700 dark:border-purple-400/50 dark:text-purple-400',
    dot: 'bg-purple-600 dark:bg-purple-400',
  },
  specialty: {
    chip: 'border-teal-600/50 bg-teal-500/10 text-teal-700 dark:border-teal-400/50 dark:text-teal-400',
    dot: 'bg-teal-600 dark:bg-teal-400',
  },
}

export function LevelChip({ level, className = '' }) {
  return (
    <span className={`chip ${LEVEL_STYLES[level].chip} ${className}`.trim()}>
      {LEVELS[level].label}
    </span>
  )
}

export function StatusChip({ status }) {
  if (!status) return null
  return <span className={`chip ${status.className}`}>{status.label}</span>
}

// AWS badge when we have one, otherwise the exam code in a tile of the level's colour
export function ExamMark({ exam, size = 48 }) {
  const box = { width: size, height: size }
  if (exam.logo) {
    return (
      <Image
        src={exam.logo}
        alt=""
        width={size}
        height={size}
        className="shrink-0 object-contain"
        style={box}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`chip shrink-0 justify-center !px-0 text-center !text-[0.625rem] !font-bold !tracking-normal ${
        LEVEL_STYLES[exam.level].chip
      }`}
      style={box}
    >
      {exam.code.split('-')[0]}
    </span>
  )
}

export const examAnchor = (code) => `exam-${code.toLowerCase()}`

// Ask the exam explorer to show one exam: it clears its filters, opens the card and
// scrolls to it. Links still carry the #exam-… href for no-JS and middle-click.
export function focusExam(code, event) {
  if (event) event.preventDefault()
  window.dispatchEvent(new CustomEvent('cert:focus', { detail: code }))
}
