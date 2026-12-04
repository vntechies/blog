import { useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/Link'
import { LEVELS, LEVEL_ORDER, exams } from '@/data/awsCertifications'
import {
  ExamMark,
  LevelChip,
  StatusChip,
  currentPrice,
  examAnchor,
  examStatus,
  usd,
  useToday,
} from './shared'

const normalize = (text) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase()

const searchText = (exam) =>
  normalize([exam.code, exam.name, exam.short, exam.summary, exam.audience].join(' '))

const COLUMNS = [
  { key: 'code', label: 'Mã', value: (e) => e.code },
  { key: 'level', label: 'Cấp độ', value: (e) => LEVEL_ORDER.indexOf(e.level) },
  { key: 'minutes', label: 'Thời gian', value: (e) => e.minutes, numeric: true },
  { key: 'questions', label: 'Số câu', value: (e) => e.questions, numeric: true },
  { key: 'passing', label: 'Điểm đạt', value: (e) => e.passing ?? 0, numeric: true },
  // Sort on the fee the table shows, which is the beta fee while a beta runs
  { key: 'price', label: 'Lệ phí', value: (e, today) => currentPrice(e, today), numeric: true },
]

const HEADER_CELL =
  'px-3 py-2.5 text-left text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-fg-subtle'

function Fact({ label, value, sub }) {
  return (
    <div className="px-1.5 py-2.5 text-center sm:px-2">
      <dt className="text-[0.625rem] font-medium uppercase tracking-[0.06em] text-fg-subtle">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-extrabold text-fg">{value}</dd>
      {sub && <dd className="text-[0.625rem] leading-tight text-fg-subtle">{sub}</dd>}
    </div>
  )
}

function ExamCard({ exam, today, highlighted }) {
  const status = examStatus(exam, today)
  const inBeta = status?.key === 'beta' && exam.betaPrice
  return (
    <article
      id={examAnchor(exam.code)}
      tabIndex={-1}
      className={`surface-panel flex flex-col outline-none transition-shadow duration-300 ${
        highlighted ? '!border-brand shadow-[4px_4px_0_0_rgb(var(--app-accent))]' : ''
      }`}
    >
      <div className="flex gap-3 p-4 sm:p-5">
        <ExamMark exam={exam} size={56} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-lg font-extrabold leading-tight text-fg">{exam.code}</h3>
            <StatusChip status={status} />
          </div>
          <p className="mt-1 text-sm font-bold leading-snug text-fg">{exam.name}</p>
          <LevelChip level={exam.level} className="mt-2" />
        </div>
      </div>

      <p className="px-4 text-sm leading-relaxed text-fg-muted sm:px-5">{exam.summary}</p>

      <dl className="mx-4 mt-4 grid grid-cols-4 divide-x divide-line border border-line sm:mx-5">
        <Fact label="Phút" value={exam.minutes} />
        <Fact label="Số câu" value={exam.questions} />
        <Fact label="Điểm đạt" value={exam.passing ?? '—'} />
        <Fact
          label="Lệ phí"
          value={usd(currentPrice(exam, today))}
          sub={inBeta ? `beta, chuẩn ${usd(exam.price)}` : null}
        />
      </dl>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs text-fg-subtle">
          <span className="text-fg-muted">Dành cho:</span> {exam.audience}
        </p>
        {exam.replaces && (
          <p className="mt-1 text-xs text-fg-subtle">
            <span className="text-fg-muted">Thay cho:</span> {exam.replaces}
          </p>
        )}
        {exam.note && (
          <p className="mt-2 border-l-2 border-brand/60 pl-2 text-xs text-fg-muted">{exam.note}</p>
        )}

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
          <li>
            <a
              href={exam.official}
              target="_blank"
              rel="noopener noreferrer"
              className="action-link !text-xs"
            >
              Trang AWS ↗
            </a>
          </li>
          {exam.guide && (
            <li>
              <a
                href={exam.guide}
                target="_blank"
                rel="noopener noreferrer"
                className="action-link !text-xs"
              >
                Exam guide ↗
              </a>
            </li>
          )}
          {(exam.posts || []).map((post) => (
            <li key={post.href}>
              <Link href={post.href} className="action-link !text-xs">
                {post.label}
              </Link>
            </li>
          ))}
        </ul>

        {exam.course && (
          <div className="mt-auto pt-4">
            <Link href={exam.course} className="action-btn-primary action-btn-sm">
              Khoá luyện thi tại VNTechies →
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}

function SortHeader({ column, sort, onSort }) {
  const active = sort.key === column.key
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}
      className={`px-3 py-2.5 font-medium ${column.numeric ? 'text-right' : 'text-left'}`}
    >
      <button
        type="button"
        onClick={() => onSort(column.key)}
        className={`inline-flex items-center gap-1 text-[0.6875rem] uppercase tracking-[0.08em] ${
          active ? 'text-brand-strong' : 'text-fg-subtle hover:text-fg'
        }`}
      >
        {column.label}
        <span aria-hidden="true">{active ? (sort.dir === 1 ? '↑' : '↓') : '↕'}</span>
      </button>
    </th>
  )
}

export default function ExamExplorer() {
  const today = useToday()
  const [level, setLevel] = useState('all')
  const [query, setQuery] = useState('')
  const [onlyCourse, setOnlyCourse] = useState(false)
  const [view, setView] = useState('cards')
  const [sort, setSort] = useState({ key: 'level', dir: 1 })
  const [highlight, setHighlight] = useState(null)
  const timer = useRef(null)

  const clearFilters = () => {
    setLevel('all')
    setQuery('')
    setOnlyCourse(false)
  }

  const reveal = (code) => {
    clearFilters()
    setView('cards')
    setHighlight(code)
    window.history.replaceState(window.history.state, '', `#${examAnchor(code)}`)
    // Wait for a card the filters had hidden to render before scrolling to it. Focus moves
    // with the scroll so keyboard and screen reader users land on the card too.
    window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        const card = document.getElementById(examAnchor(code))
        if (!card) return
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
        card.focus({ preventScroll: true })
      })
    )
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setHighlight(null), 4000)
  }

  // Links elsewhere on the page ask for an exam through focusExam(); a direct #exam-… URL
  // gets the same treatment on load.
  useEffect(() => {
    const onFocus = (event) => reveal(event.detail)
    window.addEventListener('cert:focus', onFocus)
    const match = exams.find((exam) => `#${examAnchor(exam.code)}` === window.location.hash)
    if (match) reveal(match.code)
    return () => {
      window.removeEventListener('cert:focus', onFocus)
      window.clearTimeout(timer.current)
    }
    // reveal only calls state setters and touches the DOM
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const visible = useMemo(() => {
    const needle = normalize(query.trim())
    const filtered = exams.filter(
      (exam) =>
        (level === 'all' || exam.level === level) &&
        (!onlyCourse || exam.course) &&
        (!needle || searchText(exam).includes(needle))
    )
    if (view !== 'table') return filtered
    const column = COLUMNS.find((c) => c.key === sort.key)
    return [...filtered].sort((a, b) => {
      const [x, y] = [column.value(a, today), column.value(b, today)]
      const order = typeof x === 'number' ? x - y : String(x).localeCompare(String(y))
      return order * sort.dir || exams.indexOf(a) - exams.indexOf(b)
    })
  }, [level, onlyCourse, query, sort, today, view])

  const onSort = (key) =>
    setSort((current) => ({ key, dir: current.key === key ? -current.dir : 1 }))

  const filters = [{ id: 'all', label: 'Tất cả', count: exams.length }].concat(
    LEVEL_ORDER.map((l) => ({
      id: l,
      label: LEVELS[l].label,
      count: exams.filter((e) => e.level === l).length,
    }))
  )

  return (
    <div>
      {/* Controls */}
      <div className="surface-panel p-4 sm:p-5">
        <div
          role="group"
          aria-label="Lọc theo cấp độ"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={level === filter.id}
              onClick={() => setLevel(filter.id)}
              className={`term-tab shrink-0 whitespace-nowrap !py-1.5 ${
                level === filter.id ? '!border-brand !text-fg' : ''
              }`}
            >
              {filter.label} <span className="text-fg-subtle">{filter.count}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="flex flex-1 items-center gap-2 border border-line-strong bg-canvas px-3 focus-within:border-brand">
            <span className="text-sm text-success" aria-hidden="true">
              $
            </span>
            <span className="sr-only">Tìm kỳ thi</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm mã hoặc tên: SAA, bảo mật, GenAI…"
              className="min-h-[2.75rem] w-full border-0 bg-transparent p-0 text-sm text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-0"
            />
          </label>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-fg-muted">
              <input
                type="checkbox"
                checked={onlyCourse}
                onChange={(event) => setOnlyCourse(event.target.checked)}
                className="h-4 w-4"
                style={{ accentColor: 'rgb(var(--app-accent))' }}
              />
              Có khoá VNTechies
            </label>
            <div role="group" aria-label="Kiểu hiển thị" className="flex">
              {[
                ['cards', 'Thẻ'],
                ['table', 'Bảng so sánh'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={view === id}
                  onClick={() => setView(id)}
                  className={`term-tab whitespace-nowrap !py-1.5 ${
                    view === id ? '!border-brand !text-fg' : ''
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-fg-subtle" aria-live="polite">
        Hiển thị {visible.length}/{exams.length} kỳ thi
      </p>

      {visible.length === 0 && (
        <div className="surface-panel mt-3 p-8 text-center text-sm text-fg-muted">
          Không có kỳ thi khớp bộ lọc.{' '}
          <button type="button" className="action-link" onClick={clearFilters}>
            Xoá bộ lọc
          </button>
        </div>
      )}

      {visible.length > 0 && view === 'cards' && (
        <div className="mt-3 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {visible.map((exam) => (
            <ExamCard
              key={exam.code}
              exam={exam}
              today={today}
              highlighted={highlight === exam.code}
            />
          ))}
        </div>
      )}

      {visible.length > 0 && view === 'table' && (
        <div className="surface-panel mt-3 overflow-x-auto">
          <table className="w-full min-w-[48rem] text-sm">
            <caption className="sr-only">So sánh các kỳ thi chứng chỉ AWS</caption>
            <thead className="border-b border-line bg-surface-muted">
              <tr>
                <SortHeader column={COLUMNS[0]} sort={sort} onSort={onSort} />
                <th scope="col" className={HEADER_CELL}>
                  Chứng chỉ
                </th>
                {COLUMNS.slice(1).map((column) => (
                  <SortHeader key={column.key} column={column} sort={sort} onSort={onSort} />
                ))}
                <th scope="col" className={HEADER_CELL}>
                  Khoá học
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((exam) => {
                const status = examStatus(exam, today)
                return (
                  <tr key={exam.code} className="hover:bg-brand/5">
                    <th scope="row" className="whitespace-nowrap px-3 py-3 text-left">
                      <button
                        type="button"
                        onClick={() => reveal(exam.code)}
                        className="font-extrabold text-fg hover:text-brand-strong"
                      >
                        {exam.code}
                      </button>
                    </th>
                    <td className="px-3 py-3">
                      <span className="text-fg">{exam.short}</span>
                      {status && (
                        <span className="ml-2 inline-block align-middle">
                          <StatusChip status={status} />
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <LevelChip level={exam.level} />
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-fg-muted">
                      {exam.minutes} phút
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-fg-muted">
                      {exam.questions}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-fg-muted">
                      {exam.passing ?? '—'}
                    </td>
                    <td className="px-3 py-3 text-right font-bold tabular-nums text-fg">
                      {usd(currentPrice(exam, today))}
                    </td>
                    <td className="px-3 py-3">
                      {exam.course ? (
                        <Link href={exam.course} className="action-link !text-xs">
                          Xem →
                        </Link>
                      ) : (
                        <span className="text-fg-subtle">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
