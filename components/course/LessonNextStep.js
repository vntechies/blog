import Link from '@/components/Link'
import { premiumCatalog } from '@/data/courseCatalog'
import { lessonNextSteps } from '@/data/lessonNextSteps'
import { formatVnd } from './offer'

export default function LessonNextStep({ slug }) {
  const step = lessonNextSteps[slug.split('/').slice(0, -1).join('/')]
  if (!step) return null

  const { courseSlug, courseName, guide } = step
  const course = premiumCatalog.find((c) => c.slug === courseSlug)
  const cards = [{ label: 'Đọc thêm', ...guide }]
  if (course) {
    cards.push({
      label: 'Học cùng mentor',
      href: `/courses/${courseSlug}`,
      title: courseName,
      summary: `Online buổi tối, ${course.duration}, từ ${formatVnd(course.fromPrice)}.`,
    })
  }

  return (
    <section aria-labelledby="lesson-next-step" className="mt-10">
      <h2 id="lesson-next-step" className="text-xl font-bold text-fg">
        Học tiếp theo hướng này
      </h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.href}>
            <Link
              href={card.href}
              className="surface-panel surface-panel-interactive group flex h-full flex-col p-5"
            >
              <span className="chip tone-info w-fit">{card.label}</span>
              <span className="mt-3 font-bold leading-snug text-fg group-hover:text-brand-strong">
                {card.title}
              </span>
              <span className="mt-1 text-sm text-fg-muted">{card.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
