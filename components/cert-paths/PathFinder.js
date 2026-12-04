import { useEffect, useMemo, useState } from 'react'
import Link from '@/components/Link'
import { Terminal } from '@/components/Terminal'
import { examByCode, programs, roleGroups, roles } from '@/data/awsCertifications'
import {
  ExamMark,
  LevelChip,
  StatusChip,
  examAnchor,
  examStatus,
  focusExam,
  formatMinutes,
  usd,
  useToday,
} from './shared'

const DEFAULT_ROLE = 'nguoi-moi'
const QUERY_KEY = 'vai-tro'
const OWNED_KEY = 'vntechies:aws-certs:owned'

const roleById = Object.fromEntries(roles.map((role) => [role.id, role]))

function readOwned() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(OWNED_KEY) || '[]')
    return new Set(Array.isArray(saved) ? saved.filter((code) => examByCode[code]) : [])
  } catch {
    return new Set()
  }
}

// Exam fees still to pay on this path. With vouchers on every exam is half price: the
// VNTechies voucher covers the exam after a course, and each pass earns an AWS 50% voucher
// for the next one.
function pathCost(steps, withVoucher) {
  return steps.reduce((sum, { exam }) => sum + (withVoucher ? exam.price / 2 : exam.price), 0)
}

export default function PathFinder() {
  const today = useToday()
  const [roleId, setRoleId] = useState(DEFAULT_ROLE)
  const [owned, setOwned] = useState(() => new Set())
  const [withVoucher, setWithVoucher] = useState(true)
  const [copied, setCopied] = useState('')

  // A shared link (?vai-tro=devops) or the old role anchors (#devops) pick the role
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get(QUERY_KEY)
    const fromHash = window.location.hash.slice(1)
    const initial = [fromQuery, fromHash].find((id) => id && roleById[id])
    if (initial) {
      setRoleId(initial)
      document.getElementById('lo-trinh')?.scrollIntoView()
    }
    setOwned(readOwned())
  }, [])

  const role = roleById[roleId]
  const group = roleGroups.find((g) => g.id === role.group)

  const selectRole = (id) => {
    setRoleId(id)
    setCopied('')
    const url = new URL(window.location.href)
    url.searchParams.set(QUERY_KEY, id)
    url.hash = 'lo-trinh'
    window.history.replaceState(window.history.state, '', url)
  }

  const toggleOwned = (code) => {
    setOwned((current) => {
      const next = new Set(current)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      try {
        window.localStorage.setItem(OWNED_KEY, JSON.stringify([...next]))
      } catch {
        // Private mode: the choice still holds for this visit
      }
      return next
    })
  }

  const steps = useMemo(
    () =>
      role.steps.map((step) => {
        const exam = examByCode[step.code]
        return { ...step, exam, status: examStatus(exam, today) }
      }),
    [role, today]
  )

  const remaining = steps.filter((step) => !owned.has(step.code) && step.status?.key !== 'retired')
  const required = remaining.filter((step) => !step.optional)
  const fullFees = pathCost(required, false)
  const fees = pathCost(required, withVoucher)
  const minutes = required.reduce((sum, step) => sum + step.exam.minutes, 0)
  const optionalLeft = remaining.length - required.length

  // Version-free codes: a course page can still name the previous exam version
  const courseLinks = [
    ...remaining
      .filter((step) => step.exam.course)
      .map((step) => ({ href: step.exam.course, label: `Khoá ${step.code.split('-')[0]}` })),
    ...(role.program ? [programs[role.program]] : []),
  ]

  const copyLink = async () => {
    const url = new URL(window.location.href)
    url.searchParams.set(QUERY_KEY, role.id)
    url.hash = 'lo-trinh'
    try {
      await navigator.clipboard.writeText(url.toString())
      setCopied('✓ Đã sao chép link')
    } catch {
      setCopied('Trình duyệt chặn sao chép')
    }
  }

  return (
    <div>
      {/* Field of work */}
      <div role="tablist" aria-label="Lĩnh vực" className="flex flex-wrap gap-2">
        {roleGroups.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            id={`tab-${g.id}`}
            aria-selected={g.id === group.id}
            aria-controls="lo-trinh-panel"
            onClick={() => selectRole(g.roles[0].id)}
            className="term-tab shrink-0 whitespace-nowrap !py-2 !text-sm"
          >
            {g.label}
            <span className="ml-1.5 text-fg-subtle">{g.roles.length}</span>
          </button>
        ))}
      </div>

      <div
        id="lo-trinh-panel"
        role="tabpanel"
        aria-labelledby={`tab-${group.id}`}
        className="mt-5 grid gap-5 lg:grid-cols-[17rem,minmax(0,1fr)] lg:gap-8"
      >
        {/* Roles in the field */}
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
          {group.roles.map((r) => {
            const active = r.id === role.id
            return (
              <li key={r.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectRole(r.id)}
                  className={`relative flex w-full flex-col items-start border py-3 pl-5 pr-4 text-left transition-colors duration-150 ${
                    active
                      ? 'border-brand bg-brand/10'
                      : 'border-line bg-surface hover:border-brand/60'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1 ${
                      active ? 'bg-brand' : 'bg-transparent'
                    }`}
                  />
                  <span className={`text-sm font-bold ${active ? 'text-brand-strong' : 'text-fg'}`}>
                    {r.title}
                  </span>
                  <span className="mt-0.5 text-xs text-fg-subtle">
                    {r.subtitle} · {r.steps.length} kỳ thi
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {/* The path */}
        <Terminal title={`~/lo-trinh/${role.id}`} className="min-w-0" bodyClassName="!p-0">
          <div className="border-b border-line p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="panel-heading">{role.title}</h3>
                <p className="mt-1 text-sm text-fg-subtle">{role.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={copyLink}
                aria-live="polite"
                className="action-btn-secondary action-btn-sm"
              >
                {copied || 'Sao chép link lộ trình'}
              </button>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">
              {role.description}
            </p>
            <p className="mt-3 text-xs text-fg-subtle">
              <span className="text-success"># </span>
              Bấm “Đã có” với chứng chỉ bạn đã đạt, lộ trình sẽ tính lại phần còn lại. Lựa chọn được
              lưu trên trình duyệt này.
            </p>
          </div>

          <ol className="relative space-y-3 p-4 sm:p-6" aria-label={`Lộ trình ${role.title}`}>
            {/* Rail joining the step numbers */}
            <span
              aria-hidden="true"
              className="absolute top-8 bottom-8 left-[2.125rem] w-px bg-line-strong sm:left-[2.625rem]"
            />
            {steps.map((step, index) => {
              const { exam, status } = step
              const isOwned = owned.has(step.code)
              const retired = status?.key === 'retired'
              return (
                <li key={step.code} className="relative flex gap-3 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center border text-xs font-bold ${
                      isOwned
                        ? 'border-success bg-success text-brand-on'
                        : step.optional
                        ? 'border-dashed border-line-strong bg-surface text-fg-subtle'
                        : 'border-brand bg-surface text-brand-strong'
                    }`}
                  >
                    {isOwned ? '✓' : String(index + 1).padStart(2, '0')}
                  </span>

                  <div
                    className={`flex min-w-0 flex-1 flex-col gap-3 border bg-surface p-3 sm:flex-row sm:items-center sm:p-4 ${
                      step.optional ? 'border-dashed border-line-strong' : 'border-line'
                    }`}
                  >
                    <div
                      className={`flex min-w-0 flex-1 gap-3 ${
                        isOwned || retired ? 'opacity-60' : ''
                      }`}
                    >
                      <ExamMark exam={exam} size={44} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={`#${examAnchor(exam.code)}`}
                            onClick={(event) => focusExam(exam.code, event)}
                            className="text-sm font-extrabold text-fg hover:text-brand-strong"
                          >
                            {exam.code}
                          </a>
                          <LevelChip level={exam.level} />
                          <StatusChip status={status} />
                          {step.optional && <span className="chip">Tuỳ chọn</span>}
                        </div>
                        <p className={`mt-1 text-sm text-fg ${isOwned ? 'line-through' : ''}`}>
                          {exam.short}
                        </p>
                        <p className="mt-0.5 text-xs text-fg-subtle">
                          {exam.minutes} phút · {exam.questions} câu · {usd(exam.price)}
                        </p>
                        {step.note && (
                          <p className="mt-1 text-xs text-fg-muted">
                            <span className="text-brand-strong">→ </span>
                            {step.note}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 sm:flex-col sm:items-end">
                      <button
                        type="button"
                        aria-pressed={isOwned}
                        aria-label={`${exam.code}: ${
                          isOwned ? 'bỏ đánh dấu đã có' : 'đánh dấu đã có'
                        }`}
                        onClick={() => toggleOwned(exam.code)}
                        className={`action-btn-sm ${
                          isOwned ? 'action-btn-primary' : 'action-btn-secondary'
                        }`}
                      >
                        {isOwned ? '✓ Đã có' : 'Đã có'}
                      </button>
                      {exam.course && !isOwned && (
                        <Link href={exam.course} className="action-link text-xs">
                          Khoá học →
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>

          {/* What is left */}
          <div className="border-t border-line bg-surface-muted p-4 sm:p-6">
            {required.length === 0 ? (
              <p className="text-sm font-bold text-success">
                ✓ Bạn đã có đủ các chứng chỉ chính của lộ trình này.
              </p>
            ) : (
              <dl className="grid grid-cols-3 gap-3 sm:gap-6">
                <div>
                  <dt className="panel-label">Còn lại</dt>
                  <dd className="mt-1 text-lg font-extrabold text-fg sm:text-2xl">
                    {required.length}{' '}
                    <span className="text-xs font-bold text-fg-subtle sm:text-sm">kỳ thi</span>
                  </dd>
                </div>
                <div>
                  <dt className="panel-label">Lệ phí</dt>
                  <dd className="mt-1 text-lg font-extrabold text-brand-strong sm:text-2xl">
                    {usd(fees)}
                    {fees < fullFees && (
                      <span className="block text-xs font-bold text-fg-subtle line-through sm:ml-2 sm:inline sm:text-sm">
                        {usd(fullFees)}
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="panel-label">Giờ thi</dt>
                  <dd className="mt-1 text-lg font-extrabold text-fg sm:text-2xl">
                    {formatMinutes(minutes)}
                  </dd>
                </div>
              </dl>
            )}

            {/* The VNTechies voucher, spelled out with the same caveat as the course pages */}
            <div className="mt-5 border border-brand/50 bg-brand/10 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={withVoucher}
                    onChange={(event) => setWithVoucher(event.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ accentColor: 'rgb(var(--app-accent))' }}
                  />
                  <span>
                    <span className="block text-sm font-bold text-fg">
                      Giảm 50% lệ phí thi với voucher qua{' '}
                      <span className="text-brand-strong">VNTechies</span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-fg-muted">
                      Học viên VNTechies được hỗ trợ voucher 50% cho kỳ thi sau khoá học (theo chính
                      sách từng khoá, xác nhận khi đăng ký). Sau mỗi lần đạt, AWS tặng thêm voucher
                      50% cho kỳ thi tiếp theo.
                    </span>
                  </span>
                </label>
                {withVoucher && fees < fullFees && (
                  <p className="shrink-0 pl-7 text-sm font-extrabold text-brand-strong sm:pl-0 sm:text-right">
                    Tiết kiệm {usd(fullFees - fees)}
                  </p>
                )}
              </div>
              <Link href="/courses/register" className="action-link mt-3 pl-7 !text-xs">
                Hỏi về voucher khi đăng ký →
              </Link>
            </div>
            <p className="mt-3 text-xs text-fg-subtle">
              Ước tính theo lệ phí chuẩn
              {optionalLeft > 0 ? `, chưa gồm ${optionalLeft} kỳ thi tuỳ chọn` : ''}.
            </p>

            {courseLinks.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="panel-label">Học cùng VNTechies</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {courseLinks.map((course) => (
                    <Link key={course.href} href={course.href} className="chip !py-1 !text-xs">
                      {course.label} →
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Terminal>
      </div>
    </div>
  )
}
