import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageSEO } from '@/components/SEO'
import ReportLeadForm from '@/components/report/ReportLeadForm'
import itReport2026 from '@/data/itReport2026'
import siteMetadata from '@/data/siteMetadata'
import { captureFirstTouch, isRegistered, withUtm } from '@/lib/report-lead'

const CONTENTS = [
  ['Tuyển dụng', 'tin đăng, ưu tiên của doanh nghiệp, ý định tuyển, người mới vào nghề, toàn cầu.'],
  [
    'Kỹ năng',
    'top kỹ năng và chuyên môn, nhóm tăng và giảm, vị trí khó tuyển, AI trong công việc.',
  ],
  ['Lương', 'theo kinh nghiệm, theo vai trò, khoảng lương TP.HCM và Hà Nội, so sánh khu vực.'],
  [
    'Sự nghiệp',
    'dự báo 2027, ma trận kỹ năng, gợi ý theo cấp độ, 7 hướng chuyển vai trò, 90 ngày.',
  ],
]

export default function ReportRegister() {
  const [downloadHref, setDownloadHref] = useState('')

  useEffect(() => {
    const touch = captureFirstTouch()
    if (isRegistered()) {
      setDownloadHref(withUtm(itReport2026.downloadPath, window.location.search, touch))
    }
  }, [])

  return (
    <>
      <PageSEO
        title={`Báo cáo thị trường IT Việt Nam 2026: tuyển dụng, lương, kỹ năng | ${siteMetadata.siteName}`}
        description="Tin tuyển IT giảm 16,4% nhưng Data/AI/ML lên 18,1%. Lương IT theo cấp độ và vai trò, kỹ năng đang lên, so sánh khu vực và kế hoạch 90 ngày. Tải miễn phí PDF 27 trang."
        image={itReport2026.ogImage}
      />
      <div className="grid gap-8 lg:grid-cols-[1fr,1.1fr] lg:gap-12">
        <div>
          <span className="page-eyebrow">Báo cáo · 12/2026</span>
          <h1 className="page-heading">Thị trường IT Việt Nam 2026</h1>
          <p className="page-lead">
            Tuyển dụng ít hơn, nhưng tiêu chuẩn cao hơn. Đây là báo cáo độc lập của VNTechies, tổng
            hợp 20+ nguồn công khai, chốt dữ liệu 05/12/2026. Báo cáo dành cho người làm IT từ
            fresher tới lead. Bạn sẽ thấy thị trường đang tuyển gì, trả bao nhiêu và nên chuẩn bị gì
            trong 12 tháng tới.
          </p>

          <h2 className="panel-label mt-8 mb-3">Báo cáo có gì</h2>
          <ul className="space-y-3">
            {CONTENTS.map(([title, text]) => (
              <li key={title} className="border-l-2 border-brand pl-3 text-sm text-fg-muted">
                <span className="font-bold text-fg">{title}:</span> {text}
              </li>
            ))}
          </ul>

          <p className="mt-6">
            <Link href={itReport2026.articlePath} className="action-link">
              ← Đọc bài phân tích đầy đủ
            </Link>
          </p>
        </div>

        <div id="nhan-bao-cao">
          <h2 className="panel-heading mb-4">Nhận báo cáo PDF ({itReport2026.pages} trang)</h2>
          {downloadHref && (
            <p className="mb-4 text-sm text-fg-muted">
              Bạn đã đăng ký trên trình duyệt này.{' '}
              <Link href={downloadHref} className="font-bold text-brand-strong underline">
                Tới trang tải →
              </Link>
            </p>
          )}
          <ReportLeadForm />
        </div>
      </div>
    </>
  )
}
