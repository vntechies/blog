import itReport2026 from '@/data/itReport2026'
import siteMetadata from '@/data/siteMetadata'
import { trackCourseEvent } from '@/lib/course-analytics'

export default function ReportConsult({ location = 'article' }) {
  const track = (channel) => () => trackCourseEvent('click_contact', { channel, location })

  return (
    <aside className="not-prose surface-panel my-8 p-5 sm:p-6">
      <p className="text-base font-bold text-fg">
        Muốn được gợi ý lộ trình riêng? VNTechies tư vấn 15 phút miễn phí qua Zalo.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a
          href={itReport2026.consultMessengerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="action-btn-primary"
          onClick={track('messenger')}
        >
          Nhắn TUVAN qua Messenger
        </a>
        <a
          href={siteMetadata.zalo}
          target="_blank"
          rel="noopener noreferrer"
          className="action-btn-secondary"
          onClick={track('zalo')}
        >
          Zalo {siteMetadata.zaloDisplay}
        </a>
      </div>
    </aside>
  )
}
