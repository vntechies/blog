import Image from 'next/image'
import Link from '@/components/Link'

export const DEA_RETAKE_POLICY = 'Không theo kịp thì học lại miễn phí ở lớp DEA kế tiếp.'

// Scope follows the labs listed in the DEA curriculum (layouts/CourseDEA.js).
const PIPELINE_LABS = [
  ['Amazon S3', 'Truy cập và phân tích dữ liệu trên S3'],
  ['AWS Glue', 'Chạy ETL trên một bộ dữ liệu'],
  ['Amazon Athena', 'Truy vấn dữ liệu'],
  ['Amazon EMR', 'Xử lý log'],
  ['Amazon Redshift', 'Lưu trữ và phân tích dữ liệu'],
  ['Amazon Kinesis', 'Data Firehose kết hợp OpenSearch và Dashboards'],
  ['AWS Step Functions', 'Điều phối pipeline ETL cùng Athena'],
]

// Instructor figures come from the author profile (data/authors/anmai.md).
export function DeaInstructor({ mentor }) {
  if (!mentor) return null

  return (
    <div className="mt-6 border border-line bg-surface-muted p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <Image
          src={mentor.avatar}
          alt={mentor.name}
          width={64}
          height={64}
          className="h-16 w-16 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0">
          <p className="panel-label">Giảng viên</p>
          <Link
            href={`/authors/${mentor.slug}`}
            className="mt-1 block font-bold text-fg hover:text-brand-strong"
          >
            {mentor.name}
          </Link>
          <p className="text-sm text-fg-muted">{mentor.occupation} tại MSB</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <div className="flex flex-col-reverse">
          <dt className="text-xs text-fg-subtle">Học viên</dt>
          <dd className="text-2xl font-extrabold text-brand-strong">{mentor.studentCount}+</dd>
        </div>
        <div className="flex flex-col-reverse">
          <dt className="text-xs text-fg-subtle">Tỷ lệ thành công</dt>
          <dd className="text-2xl font-extrabold text-brand-strong">{mentor.successRate}%</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-fg-subtle">
        Số liệu theo hồ sơ giảng viên, không phải cam kết đỗ DEA-C01 hay cam kết việc làm.
      </p>
      <p className="mt-3 border-t border-line pt-3 text-sm font-bold text-fg">
        {DEA_RETAKE_POLICY}
      </p>
    </div>
  )
}

export function DeaCapstone() {
  return (
    <section className="border-t border-line pt-8" aria-labelledby="dea-capstone">
      <p className="page-eyebrow">Thực hành pipeline & capstone</p>
      <h2 id="dea-capstone" className="mt-3 text-2xl font-bold text-fg">
        Từ lab pipeline trên AWS đến dự án đưa vào CV
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-fg-muted">
        Chương trình có các bài lab theo từng chặng của pipeline dữ liệu, cùng capstone trong lộ
        trình đầy đủ.
      </p>
      <ul className="mt-6 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {PIPELINE_LABS.map(([service, scope]) => (
          <li key={service} className="bg-surface p-4">
            <p className="text-sm font-bold text-fg">{service}</p>
            <p className="mt-1 text-sm text-fg-muted">{scope}</p>
          </li>
        ))}
        <li className="bg-surface-muted p-4">
          <p className="text-sm font-bold text-brand-strong">Đầu ra: dự án capstone</p>
          <p className="mt-1 text-sm text-fg-muted">
            Một dự án để bạn đưa vào CV. Đây không phải cam kết việc làm.
          </p>
        </li>
      </ul>
    </section>
  )
}
