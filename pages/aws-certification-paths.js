import Image from 'next/image'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { Terminal } from '@/components/Terminal'
import ExamChanges from '@/components/cert-paths/ExamChanges'
import ExamExplorer from '@/components/cert-paths/ExamExplorer'
import PathFinder from '@/components/cert-paths/PathFinder'
import {
  LEVEL_STYLES,
  examAnchor,
  examStatus,
  focusExam,
  formatDate,
  useToday,
} from '@/components/cert-paths/shared'
import {
  LEVELS,
  LEVEL_ORDER,
  UPDATED_AT,
  exams,
  faq,
  programs,
  roles,
} from '@/data/awsCertifications'
import { premiumCatalog } from '@/data/courseCatalog'
import siteMetadata from '@/data/siteMetadata'
import { breadcrumbList } from '@/lib/schema'

const COMMUNITY_URL = 'https://www.facebook.com/groups/acevntechies/'

const openExams = exams.filter((exam) => !exam.retires || exam.retires >= UPDATED_AT)
const prices = exams.map((exam) => exam.price)

const facts = [
  { value: String(openExams.length), label: 'Kỳ thi đang mở' },
  { value: String(LEVEL_ORDER.length), label: 'Cấp độ chứng chỉ' },
  { value: `$${Math.min(...prices)}–${Math.max(...prices)}`, label: 'Lệ phí mỗi kỳ thi' },
  { value: '3 năm', label: 'Hiệu lực chứng chỉ' },
]

const sections = [
  ['cap-do', 'Cấp độ'],
  ['lo-trinh', 'Lộ trình theo vai trò'],
  ['ky-thi', 'Tra cứu kỳ thi'],
  ['thay-doi', 'Thay đổi mới'],
  ['hoi-dap', 'Hỏi đáp'],
]

const tips = [
  {
    title: 'Đọc exam guide trước',
    body: 'Exam guide liệt kê từng domain và trọng số điểm. Ôn theo đó, đừng ôn theo danh sách dịch vụ.',
  },
  {
    title: 'Làm lab trên tài khoản thật',
    body: 'Dùng AWS Free Tier và đặt AWS Budgets cảnh báo chi phí trước khi bắt đầu.',
  },
  {
    title: 'Luyện đề có lời giải',
    body: 'Đề AWS hỏi lựa chọn tốt nhất cho một tình huống. Hiểu vì sao đáp án sai là sai quan trọng hơn điểm số.',
  },
  {
    title: 'Đặt lịch thi sớm',
    body: 'Có ngày thi giúp giữ nhịp ôn. Bạn được đổi lịch tối đa 2 lần, miễn phí nếu báo trước 24 giờ.',
  },
  {
    title: 'Xin ESL +30 một lần',
    body: 'Thi bằng tiếng Anh thì xin thêm 30 phút trong AWS Certification Account trước khi đăng ký.',
  },
  {
    title: 'Học cùng người đã thi',
    body: 'Hỏi kinh nghiệm và tài liệu trong cộng đồng VNTechies trước khi tự mày mò.',
    href: COMMUNITY_URL,
  },
]

const testimonials = [
  {
    quote: 'Khoá học rất thực tế, mentor tận tâm, mình đã pass SAA-C03 ngay lần đầu!',
    name: 'Võ Phi Hùng',
    role: 'Division Manager',
    image: '/static/images/customers/vophihung.jpg',
  },
  {
    quote: 'Nội dung chi tiết, nhiều lab thực hành, cực kỳ hữu ích cho người mới.',
    name: 'Lê Văn Thắng',
    role: 'Tech Lead',
    image: '/static/images/customers/lethang.jpg',
  },
  {
    quote: 'Rất nhiều kiến thức chất lượng và hữu ích cho người muốn tìm hiểu về Tech.',
    name: 'Trần Duy Mạnh',
    role: 'Data Engineer',
    image: '/static/images/customers/tranduymanh.jpg',
  },
]

const catalogDuration = (href) =>
  premiumCatalog.find((entry) => `/courses/${entry.slug}` === href)?.duration

// Exam-prep courses in path order, then the bootcamps
const examCourses = exams
  .filter((exam) => exam.course)
  .map((exam) => ({ exam, duration: catalogDuration(exam.course) }))

const programCourses = Object.values(programs).map((program) => ({
  ...program,
  duration: catalogDuration(program.href),
}))

const STATUS_MARK = { new: '✓', beta: 'β', retiring: '!', retired: '×' }
const STATUS_TONE = {
  new: 'text-success',
  beta: 'text-brand-strong',
  retiring: 'text-danger',
  retired: 'text-danger',
}

function statusLine(exam, status) {
  if (status.key === 'new') return `bản mới từ ${formatDate(exam.since)}`
  if (status.key === 'beta') {
    return exam.gaDate ? `beta, chính thức ${formatDate(exam.gaDate)}` : 'beta, chứng chỉ mới'
  }
  return status.label.toLowerCase()
}

// Exams a reader should know about first: new versions, betas, retirements
function HeroStatus() {
  const today = useToday()
  const notable = exams
    .map((exam) => ({ exam, status: examStatus(exam, today) }))
    .filter(({ status }) => status)

  return (
    <Terminal title="~/aws-certs" className="shadow-xl" bodyClassName="!p-0">
      <div className="px-4 pt-4 pb-2 text-xs sm:px-5 sm:text-sm">
        <p className="term-prompt text-fg">aws-certs status</p>
        <p className="mt-1 text-fg-subtle"># đối chiếu với AWS ngày {formatDate(UPDATED_AT)}</p>
      </div>
      <ul className="px-2 pb-2 text-xs sm:px-3 sm:text-sm">
        {notable.map(({ exam, status }) => (
          <li key={exam.code}>
            <a
              href={`#${examAnchor(exam.code)}`}
              onClick={(event) => focusExam(exam.code, event)}
              className="group grid grid-cols-[1.25rem,5.5rem,minmax(0,1fr)] items-baseline gap-2 px-2 py-1.5 hover:bg-brand/10"
            >
              <span className={`font-bold ${STATUS_TONE[status.key]}`} aria-hidden="true">
                {STATUS_MARK[status.key]}
              </span>
              <span className="font-bold text-fg group-hover:text-brand-strong">{exam.code}</span>
              <span className="truncate text-fg-muted">{statusLine(exam, status)}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="flex items-center border-t border-line px-4 py-3 sm:px-5">
        <a href="#thay-doi" className="action-link !text-xs">
          Xem lịch thay đổi kỳ thi ↓
        </a>
        <span className="term-cursor ml-2" aria-hidden="true" />
      </p>
    </Terminal>
  )
}

function SectionHeader({ eyebrow, title, lead, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <span className="page-eyebrow">{eyebrow}</span>
        <h2 className="page-heading">{title}</h2>
        {lead && <p className="page-lead">{lead}</p>}
      </div>
      {children}
    </div>
  )
}

export default function AWSCertificationPaths() {
  const pageUrl = `${siteMetadata.siteUrl}/aws-certification-paths`

  return (
    <>
      <PageSEO
        title="Lộ trình học AWS và chứng chỉ AWS 2026 theo vai trò | VNTechies"
        description={`Lộ trình học AWS theo vai trò: nên thi chứng chỉ nào trước, thời lượng, lệ phí, điểm đạt của ${openExams.length} kỳ thi. Cập nhật SAP-C03, DVA-C03, MLA-C02 và kỳ thi sắp ngừng.`}
        image="/static/images/aws.png"
        structuredData={breadcrumbList([
          { name: 'Trang chủ', item: siteMetadata.siteUrl },
          { name: 'Lộ trình chứng chỉ AWS', item: pageUrl },
        ])}
      />

      {/* Hero */}
      <section className="pt-10 pb-10 sm:pt-16 sm:pb-14 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr,1fr] lg:gap-14">
          <div>
            <span className="page-eyebrow">
              Lộ trình chứng chỉ AWS · cập nhật {formatDate(UPDATED_AT)}
            </span>
            <h1 className="page-display">
              <span className="block">Lộ trình học AWS</span>{' '}
              <span className="page-highlight block">và chứng chỉ theo vai trò</span>
            </h1>
            <p className="page-lead max-w-xl">
              {openExams.length} kỳ thi, {LEVEL_ORDER.length} cấp độ, {roles.length} lộ trình theo
              vai trò. Chọn vai trò để biết nên thi gì trước, tốn bao nhiêu thời gian và lệ phí, kèm
              khóa học và kinh nghiệm thi bằng tiếng Việt.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <a href="#lo-trinh" className="action-btn-primary action-btn-lg">
                Tìm lộ trình của bạn ↓
              </a>
              <a href="#ky-thi" className="action-btn-secondary action-btn-lg">
                Tra cứu {exams.length} kỳ thi
              </a>
            </div>
            <nav aria-label="Trong trang này" className="mt-8">
              <ul className="flex flex-wrap gap-2">
                {sections.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="chip !py-1">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="mt-6 text-sm text-fg-muted">
              Chưa từng dùng AWS? Đọc{' '}
              <Link href="/blog/aws/hoc-aws-bat-dau-tu-dau" className="action-link">
                Học AWS bắt đầu từ đâu
              </Link>{' '}
              trước.
            </p>
          </div>

          <HeroStatus />
        </div>
      </section>

      {/* Facts */}
      <dl className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
        {facts.map((fact, index) => (
          <div
            key={fact.label}
            className={`flex flex-col-reverse justify-end gap-1 py-5 sm:px-6 ${
              index % 2 === 1 ? 'border-l border-line pl-4' : ''
            } ${index >= 2 ? 'border-t border-line sm:border-t-0' : ''} ${
              index === 2 ? 'sm:border-l' : ''
            }`}
          >
            <dt className="panel-label">{fact.label}</dt>
            <dd className="text-3xl font-extrabold tabular-nums text-brand-strong sm:text-4xl">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>

      {/* Levels at a glance */}
      <section id="cap-do" className="page-section">
        <SectionHeader
          eyebrow="Hệ thống chứng chỉ"
          title="5 cấp độ, từ nền tảng đến chuyên sâu"
          lead="AWS không bắt buộc thi theo thứ tự. Cấp độ cho biết lượng kinh nghiệm AWS kỳ vọng ở người thi. Bấm một mã để xem chi tiết kỳ thi."
        />
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {LEVEL_ORDER.map((level, index) => (
            <li key={level} className="surface-panel flex flex-col p-5">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 ${LEVEL_STYLES[level].dot}`} aria-hidden="true" />
                <span className="text-xs font-bold text-fg-subtle">0{index + 1}</span>
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-fg">{LEVELS[level].label}</h3>
              <p className="mt-1 text-xs leading-relaxed text-fg-muted">{LEVELS[level].blurb}</p>
              <ul className="mt-4 space-y-3 border-t border-line pt-4">
                {exams
                  .filter((exam) => exam.level === level)
                  .map((exam) => (
                    <li key={exam.code}>
                      <a
                        href={`#${examAnchor(exam.code)}`}
                        onClick={(event) => focusExam(exam.code, event)}
                        className="group block text-sm"
                      >
                        <span className="block font-bold text-fg group-hover:text-brand-strong">
                          {exam.code}
                        </span>
                        <span className="block text-xs leading-snug text-fg-subtle">
                          {exam.short}
                        </span>
                      </a>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {/* Role paths */}
      <section id="lo-trinh" className="page-section border-t border-line">
        <SectionHeader
          eyebrow="Lộ trình theo vai trò"
          title="Bạn muốn làm gì trên AWS?"
          lead="Chọn lĩnh vực và vai trò. Lộ trình hiện các kỳ thi theo thứ tự nên thi, phần nào tuỳ chọn, và lệ phí còn lại sau khi trừ chứng chỉ bạn đã có."
        />
        <PathFinder />
      </section>

      {/* Exam explorer */}
      <section id="ky-thi" className="page-section border-t border-line">
        <SectionHeader
          eyebrow="Tra cứu kỳ thi"
          title="Thông tin từng kỳ thi"
          lead="Thời lượng, số câu, điểm đạt và lệ phí theo trang chính thức của AWS. Chuyển sang bảng để so sánh và sắp xếp."
        />
        <ExamExplorer />
      </section>

      {/* What changed */}
      <section id="thay-doi" className="page-section border-t border-line">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr),minmax(0,1.6fr)] lg:gap-14">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <span className="page-eyebrow">Thay đổi kỳ thi</span>
            <h2 className="page-heading">Đề mới, chứng chỉ mới và chứng chỉ ngừng thi</h2>
            <p className="page-lead">
              Thi bản nào thì ôn theo exam guide của bản đó. Chứng chỉ đã đạt vẫn có hiệu lực đủ 3
              năm, kể cả khi kỳ thi đổi mã hoặc ngừng tổ chức.
            </p>
            <p className="mt-4 text-xs text-fg-subtle">
              <span className="text-success"># </span>
              Mỗi mục có link tới nguồn của AWS. Ngày có thể thay đổi, hãy kiểm tra trước khi đăng
              ký.
            </p>
          </div>
          <ExamChanges />
        </div>
      </section>

      {/* Study tips and FAQ */}
      <section id="hoi-dap" className="page-section border-t border-line">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <span className="page-eyebrow">Ôn thi hiệu quả</span>
            <h2 className="page-heading">6 việc nên làm trước ngày thi</h2>
            <ol className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
              {tips.map((tip, index) => (
                <li key={tip.title} className="bg-surface p-5">
                  <p className="text-xs font-bold text-brand-strong">0{index + 1}</p>
                  <h3 className="mt-2 text-sm font-bold text-fg">{tip.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">{tip.body}</p>
                  {tip.href && (
                    <a
                      href={tip.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-link mt-2 !text-xs"
                    >
                      Vào cộng đồng ↗
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div>
            <span className="page-eyebrow">Câu hỏi thường gặp</span>
            <h2 className="page-heading">Trước khi đăng ký thi</h2>
            <div className="mt-8 border-t border-line">
              {faq.map(({ q, a, source }) => (
                <details key={q} className="border-b border-line">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-sm font-bold text-fg sm:text-base">
                    <span>{q}</span>
                    <span className="faq-marker shrink-0 text-brand-strong" aria-hidden="true" />
                  </summary>
                  <div className="pb-5 text-sm leading-relaxed text-fg-muted">
                    <p>{a}</p>
                    {source && (
                      <a
                        href={source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-link mt-2 !text-xs"
                      >
                        Nguồn AWS ↗
                      </a>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="khoa-hoc" className="page-section border-t border-line">
        <SectionHeader
          eyebrow="Học cùng VNTechies"
          title="Khóa luyện thi và bootcamp có mentor"
          lead="Học theo lớp, làm lab trên tài khoản AWS thực hành và hỏi trực tiếp mentor đang làm việc với AWS."
        >
          <Link href="/courses" className="action-btn-secondary shrink-0">
            Xem tất cả khóa học →
          </Link>
        </SectionHeader>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {examCourses.map(({ exam, duration }) => (
            <Link
              key={exam.code}
              href={exam.course}
              className="surface-panel surface-panel-interactive group flex flex-col p-5"
            >
              <span className={`chip w-fit ${LEVEL_STYLES[exam.level].chip}`}>
                {LEVELS[exam.level].label}
              </span>
              <p className="mt-3 font-bold leading-snug text-fg group-hover:text-brand-strong">
                {exam.short}
              </p>
              <p className="mt-1 text-xs text-fg-subtle">
                Khóa luyện thi {exam.code.split('-')[0]}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <span className="text-xs text-fg-muted">{duration}</span>
                <span className="action-link !text-xs">Xem →</span>
              </div>
            </Link>
          ))}
          {programCourses.map((program) => (
            <Link
              key={program.href}
              href={program.href}
              className="surface-panel surface-panel-interactive group flex flex-col p-5"
            >
              <span className="chip tone-info w-fit">Bootcamp</span>
              <p className="mt-3 font-bold leading-snug text-fg group-hover:text-brand-strong">
                {program.label}
              </p>
              <p className="mt-1 text-xs text-fg-subtle">Lộ trình trọn gói theo nghề</p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <span className="text-xs text-fg-muted">{program.duration}</span>
                <span className="action-link !text-xs">Xem →</span>
              </div>
            </Link>
          ))}
        </div>

        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <li key={item.name} className="surface-panel flex flex-col p-5 sm:p-6">
              <blockquote className="flex-1 text-sm leading-relaxed text-fg">
                “{item.quote}”
              </blockquote>
              <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                <Image
                  src={item.image}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-fg">{item.name}</p>
                  <p className="text-xs text-fg-subtle">{item.role}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Call to action */}
      <section className="pb-16 sm:pb-20">
        <div className="surface-brand px-6 py-10 sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.1em]">
              {'// Chưa chắc bắt đầu từ đâu?'}
            </p>
            <h2 className="page-heading mt-3 !text-brand-on">
              Nói cho mentor biết bạn đang ở đâu, nhận lộ trình chứng chỉ phù hợp
            </h2>
            <p className="mt-3 text-sm sm:text-base">
              Tư vấn miễn phí, không ràng buộc. Hoặc hỏi cộng đồng những người đã thi.
            </p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link href="/courses/register" className="action-btn-inverse action-btn-lg">
              Nhận tư vấn lộ trình →
            </Link>
            <a
              href={COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="action-btn-on-brand action-btn-lg"
            >
              Vào cộng đồng
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
