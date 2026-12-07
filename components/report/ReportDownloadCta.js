import Link from 'next/link'
import itReport2026 from '@/data/itReport2026'
import { trackCourseEvent } from '@/lib/course-analytics'

// Reusable "get the report" block. Works inside MDX posts (`.prose`) and on plain pages.
export default function ReportDownloadCta({
  location = 'article',
  articleSlug = itReport2026.articleSlug,
  title = 'Tải báo cáo đầy đủ: Thị trường IT Việt Nam 2026',
}) {
  return (
    <aside className="not-prose surface-panel-muted my-8 border-l-4 border-l-brand p-5 sm:p-6">
      <p className="panel-label">Báo cáo độc lập của VNTechies · PDF {itReport2026.pages} trang</p>
      <p className="mt-2 text-lg font-extrabold leading-snug text-fg sm:text-xl">{title}</p>
      <p className="mt-2 text-sm text-fg-muted">
        Tuyển dụng, kỹ năng, lương, dự báo 2027 và kế hoạch 90 ngày. Mỗi số liệu trong PDF có đường
        dẫn tới nguồn gốc.
      </p>
      <Link
        href={itReport2026.registerPath}
        className="action-btn-primary mt-4"
        onClick={() =>
          trackCourseEvent('click_report_cta', { location, article_slug: articleSlug })
        }
      >
        Tải báo cáo PDF →
      </Link>
    </aside>
  )
}
