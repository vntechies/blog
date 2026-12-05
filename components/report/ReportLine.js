import Link from 'next/link'
import itReport2026 from '@/data/itReport2026'
import { trackCourseEvent } from '@/lib/course-analytics'

// The one-line pointer to the report article, used on the homepage and /courses.
export default function ReportLine({ location, className = '' }) {
  return (
    <p className={className}>
      <Link
        href={itReport2026.articlePath}
        className="action-link"
        onClick={() =>
          trackCourseEvent('click_report_cta', {
            location,
            article_slug: itReport2026.articleSlug,
          })
        }
      >
        Báo cáo thị trường IT 2026 →
      </Link>
    </p>
  )
}
