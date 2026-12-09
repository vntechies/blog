import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { PageSEO } from '@/components/SEO'
import ReportConsult from '@/components/report/ReportConsult'
import itReport2026, { reportPdfHref } from '@/data/itReport2026'
import siteMetadata from '@/data/siteMetadata'
import { trackCourseEvent } from '@/lib/course-analytics'
import { captureFirstTouch, isRegistered, markRegistered, withUtm } from '@/lib/report-lead'

export default function ReportDownload() {
  const router = useRouter()
  const [allowed, setAllowed] = useState(false)
  const [showNextClass, setShowNextClass] = useState(false)
  const { nextClass } = itReport2026

  // Soft gate. `tu=email` marks the link inside the confirmation email, which is
  // often opened on another device than the one that registered.
  useEffect(() => {
    const touch = captureFirstTouch()
    if (new URLSearchParams(window.location.search).get('tu') === 'email') markRegistered()
    if (!isRegistered()) {
      router.replace(withUtm(itReport2026.registerPath, window.location.search, touch))
      return
    }
    setAllowed(true)
    const [year, month, day] = nextClass.hideFrom
    setShowNextClass(new Date() < new Date(year, month - 1, day))
    // Runs once on arrival; the router object changes identity on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <PageSEO
        title={`Tải báo cáo Thị trường IT Việt Nam 2026 | ${siteMetadata.siteName}`}
        description="Trang tải báo cáo Thị trường IT Việt Nam 2026 của VNTechies."
        image={itReport2026.ogImage}
        noindex
        showCanonical={false}
      />
      <div className="mx-auto max-w-3xl">
        {!allowed ? (
          <p className="surface-panel surface-panel-lg text-sm text-fg-muted" role="status">
            Đang kiểm tra đăng ký… Nếu bạn chưa đăng ký,{' '}
            <Link
              href={itReport2026.registerPath}
              className="font-bold text-brand-strong underline"
            >
              đăng ký tại đây
            </Link>
            .
          </p>
        ) : (
          <>
            <section className="surface-panel surface-panel-lg">
              <span className="page-eyebrow">Báo cáo của bạn</span>
              <h1 className="page-heading">Thị trường IT Việt Nam 2026</h1>
              <p className="page-lead">
                Báo cáo độc lập của VNTechies, tổng hợp 20+ nguồn công khai, chốt dữ liệu
                05/12/2026. Số liệu thứ cấp và dự báo được ghi nhãn trong báo cáo.
              </p>
              <a
                href={reportPdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn-primary action-btn-lg mt-6"
                onClick={() =>
                  // Not `file_download`: GA4 Enhanced Measurement already sends that for .pdf links.
                  trackCourseEvent('report_download', {
                    file_name: itReport2026.fileName,
                    report_version: itReport2026.version,
                  })
                }
              >
                Tải PDF ({itReport2026.pages} trang)
              </a>
              <p className="mt-5">
                <Link href={itReport2026.articlePath} className="action-link">
                  ← Đọc bài phân tích đầy đủ
                </Link>
              </p>
            </section>

            <section className="surface-panel-muted p-5 sm:p-6">
              <h2 className="panel-heading">Bài phân tích theo chủ đề</h2>
              <ul className="mt-3 space-y-3">
                {itReport2026.topicArticles.map(({ slug, title }) => (
                  <li key={slug} className="border-l-2 border-brand pl-3 text-sm">
                    <Link
                      href={`/blog/${slug}`}
                      className="font-bold text-fg hover:text-brand-strong"
                    >
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <ReportConsult location="report_download" />

            {showNextClass && (
              <aside className="surface-panel-muted p-5 sm:p-6">
                <p className="text-base font-bold text-fg">
                  Lớp gần nhất: {nextClass.name} khai giảng {nextClass.startsOn}
                </p>
                <Link href={nextClass.href} className="action-link mt-3">
                  Xem khóa DEA-C01 →
                </Link>
              </aside>
            )}
          </>
        )}
      </div>
    </>
  )
}
