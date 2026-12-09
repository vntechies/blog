import { examByCode, examChanges } from '@/data/awsCertifications'
import { examAnchor, focusExam, formatDate, useToday } from './shared'

// Exam versions, launches and retirements as a dated log, with a "today" rule between
// what has happened and what is coming.
export default function ExamChanges() {
  const today = useToday()
  const firstUpcoming = examChanges.findIndex((change) => change.date > today)

  return (
    <ol className="border-l border-line-strong">
      {examChanges.map((change, index) => {
        const upcoming = change.date > today
        const linkable = Boolean(examByCode[change.code])
        return (
          <li key={`${change.date}-${change.code}`}>
            {index === firstUpcoming && (
              <p className="relative flex items-center gap-3 py-3 pl-5 text-xs font-bold uppercase tracking-[0.08em] text-brand-strong">
                <span aria-hidden="true" className="absolute left-0 h-px w-3 bg-brand" />
                Hôm nay · {formatDate(today)}
                <span aria-hidden="true" className="h-px flex-1 bg-brand/40" />
              </p>
            )}
            <div className="relative grid gap-1 py-4 pl-5 sm:grid-cols-[8.5rem,minmax(0,1fr)] sm:gap-6">
              <span
                aria-hidden="true"
                className={`absolute -left-[0.3125rem] top-[1.4rem] h-2.5 w-2.5 border ${
                  upcoming ? 'border-brand bg-canvas' : 'border-fg-subtle bg-fg-subtle'
                }`}
              />
              <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
                <time dateTime={change.date} className="text-sm font-bold tabular-nums text-fg">
                  {formatDate(change.date, change.precision)}
                </time>
                <span className={`chip ${upcoming ? 'border-brand/50 text-brand-strong' : ''}`}>
                  {upcoming ? 'Sắp tới' : 'Đã áp dụng'}
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-fg">
                  {linkable ? (
                    <a
                      href={`#${examAnchor(change.code)}`}
                      onClick={(event) => focusExam(change.code, event)}
                      className="mr-2 text-brand-strong hover:underline"
                    >
                      {change.code}
                    </a>
                  ) : (
                    <span className="mr-2 text-fg-subtle line-through">{change.code}</span>
                  )}
                  {change.title}
                </p>
                <p className="mt-1 text-sm text-fg-muted">{change.detail}</p>
                <a
                  href={change.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-link mt-1.5 !text-xs"
                >
                  Nguồn AWS ↗
                </a>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
