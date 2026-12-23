import Link from '@/components/Link'
import { learningGuides } from '@/data/learningGuides'

export default function LearningGuides({ className = '' }) {
  return (
    <section aria-labelledby="learning-guides" className={className}>
      <span className="page-eyebrow">Đọc trước khi chọn khóa</span>
      <h2 id="learning-guides" className="page-heading">
        Chưa biết bắt đầu từ đâu?
      </h2>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {learningGuides.map((guide) => (
          <li key={guide.href}>
            <Link
              href={guide.href}
              className="surface-panel surface-panel-interactive group flex h-full flex-col p-5"
            >
              <span className="chip tone-info w-fit">{guide.topic}</span>
              <span className="mt-3 font-bold leading-snug text-fg group-hover:text-brand-strong">
                {guide.title}
              </span>
              <span className="mt-1 text-sm text-fg-muted">{guide.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
