import Image from '@/components/Image'
import Link from '@/components/Link'
import { Terminal } from '@/components/Terminal'
import { FaEnvelope, FaFacebookF, FaGithub, FaGlobe, FaLinkedinIn, FaTwitter } from 'react-icons/fa'
import {
  normalizeCertifications,
  parseTestimonial,
  profileStats,
  technicalCertCount,
} from '@/lib/author-profile.mjs'

const SOCIALS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedinIn },
  { key: 'github', label: 'GitHub', Icon: FaGithub },
  { key: 'facebook', label: 'Facebook', Icon: FaFacebookF },
  { key: 'twitter', label: 'X / Twitter', Icon: FaTwitter },
  { key: 'website', label: 'Website', Icon: FaGlobe },
]

// Long lists fold after this many, so a 22-item list stays scannable. A fold that would
// hide only one or two is not worth the click, so those lists show in full.
const VISIBLE_CERTS = 8

// Tile colour follows the level: teaching credentials and Professional/Expert exams in
// the accent, specialties in the info hue, everything else neutral.
const tileClass = (cert) => {
  if (cert.rank <= 1) return 'border-brand/50 bg-brand/10 text-brand-strong'
  if (cert.rank === 2) return 'border-info/50 text-info-soft'
  return 'border-line-strong text-fg-subtle'
}

// avatarCrop ({ x, y, size }, fractions of a square photo) frames a small face in a wide
// shot. The OG card script applies the same crop, so page and card show the same framing.
const cropStyle = ({ x, y, size }) => ({
  width: `${100 / size}%`,
  height: 'auto',
  left: `${(-x / size) * 100}%`,
  top: `${(-y / size) * 100}%`,
})

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : ''

function ProfileSection({ id, label, meta, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="grid gap-5 border-t border-line py-10 sm:py-12 lg:grid-cols-[13rem,minmax(0,1fr)] lg:gap-10"
    >
      <div>
        <h2 id={`${id}-heading`} className="page-eyebrow mb-0">
          {label}
        </h2>
        {meta && <p className="mt-2 text-sm text-fg-subtle">{meta}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function CertificationItem({ cert }) {
  return (
    <li className="flex items-start gap-3 border border-line bg-surface p-3.5">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center border text-[0.625rem] font-bold tracking-wide ${tileClass(
          cert
        )}`}
        aria-hidden="true"
      >
        {cert.tile}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-snug text-fg">{cert.name}</p>
        <p className="mt-1 text-xs text-fg-subtle">
          {[cert.issuer, cert.level].filter(Boolean).join(' · ')}
        </p>
        {cert.proof && (
          <a
            href={cert.proof}
            target="_blank"
            rel="noopener noreferrer"
            className="action-link mt-1.5 text-xs"
          >
            Xem chứng nhận ↗<span className="sr-only">: {cert.name}</span>
          </a>
        )}
      </div>
    </li>
  )
}

const RECENT_POSTS = 5

function PostList({ posts }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <time
              dateTime={post.date}
              className="shrink-0 text-xs tabular-nums text-fg-subtle sm:w-24"
            >
              {formatDate(post.date)}
            </time>
            <span className="flex-1 font-bold leading-snug text-fg transition-colors group-hover:text-brand-strong">
              {post.title}
            </span>
            <span
              className="hidden text-brand-strong transition-transform group-hover:translate-x-1 sm:inline"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function AuthorLayout({
  children,
  frontMatter,
  authorPosts = [],
  hasBody = true,
  ogImage = null,
  courses = [],
}) {
  const {
    name,
    avatar = '/static/images/authors/anhcloud.jpeg',
    avatarCrop,
    occupation,
    company,
    email,
    startYear,
    studentCount,
    highlights = [],
    certifications: rawCertifications = [],
    testimonials = [],
    isMentor,
    slug,
  } = frontMatter

  const certifications = normalizeCertifications(rawCertifications)
  const certCount = technicalCertCount(certifications)
  const stats = profileStats({
    startYear,
    studentCount,
    certifications,
    postCount: authorPosts.length,
  })
  const quotes = (testimonials || []).map(parseTestimonial).filter((t) => t.quote)
  const socials = SOCIALS.filter((s) => frontMatter[s.key])
  const linkedin = frontMatter.linkedin
  const photoName = avatar.split('/').pop()
  const foldAt = certifications.length > VISIBLE_CERTS + 2 ? VISIBLE_CERTS : certifications.length
  const visibleCerts = certifications.slice(0, foldAt)
  const foldedCerts = certifications.slice(foldAt)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 py-5 text-xs text-fg-muted"
      >
        <Link href="/about" className="hover:text-brand-strong">
          Đội ngũ
        </Link>
        <span aria-hidden="true">/</span>
        <span>{isMentor ? 'Mentor' : 'Tác giả'}</span>
        <span aria-hidden="true">/</span>
        <span className="text-fg" aria-current="page">
          {name}
        </span>
      </nav>

      {/* Hero: who, what they do, why trust them */}
      <header className="grid gap-10 pb-10 pt-2 lg:grid-cols-[minmax(0,1fr),20rem] lg:gap-14">
        <div className="min-w-0 lg:py-4">
          <p className="page-eyebrow">{isMentor ? 'Mentor · VNTechies' : 'Tác giả · VNTechies'}</p>
          <h1 className="page-display">{name}</h1>
          {occupation && (
            <p className="mt-4 text-lg font-bold leading-snug text-fg sm:text-xl">
              {occupation}
              {company && (
                <>
                  {' '}
                  <span className="whitespace-nowrap text-brand-strong">@ {company}</span>
                </>
              )}
            </p>
          )}

          {highlights.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {highlights.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-snug text-fg-prose">
                  <span className="mt-px shrink-0 font-bold text-brand-strong" aria-hidden="true">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {isMentor ? (
              <Link href="/courses/register" className="action-btn-primary">
                Học cùng mentor →
              </Link>
            ) : (
              authorPosts.length > 0 && (
                <a href="#bai-viet" className="action-btn-primary">
                  Đọc bài viết ↓
                </a>
              )
            )}
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="action-btn-secondary"
              >
                <FaLinkedinIn aria-hidden="true" /> Hồ sơ LinkedIn ↗
              </a>
            )}
          </div>

          {(socials.length > 1 || email) && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Liên kết khác">
              {socials
                .filter((s) => s.key !== 'linkedin')
                .map(({ key, label, Icon }) => (
                  <li key={key}>
                    <a
                      href={frontMatter[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="icon-btn"
                      title={label}
                    >
                      <Icon aria-hidden="true" />
                      <span className="sr-only">{label}</span>
                    </a>
                  </li>
                ))}
              {email && (
                <li>
                  <a href={`mailto:${email}`} className="icon-btn" title="Email">
                    <FaEnvelope aria-hidden="true" />
                    <span className="sr-only">Email {email}</span>
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>

        <aside className="order-first w-full max-w-[13rem] sm:max-w-[16rem] lg:order-none lg:max-w-none">
          <Terminal title={photoName} bodyClassName="!p-0" className="shadow-xl">
            <div className="relative aspect-square overflow-hidden">
              <Image
                src={avatar}
                alt={`Ảnh chân dung ${name}`}
                width={640}
                height={640}
                priority
                className={
                  avatarCrop ? 'absolute max-w-none' : 'absolute inset-0 h-full w-full object-cover'
                }
                style={avatarCrop ? cropStyle(avatarCrop) : undefined}
              />
            </div>
          </Terminal>
          {ogImage && (
            <a
              href={ogImage}
              download={`${slug || 'mentor'}-vntechies.png`}
              className="action-link mt-4"
            >
              ↓ Tải profile card (PNG)
            </a>
          )}
        </aside>
      </header>

      {/* One number on its own reads as a gap, not a fact; the sections below carry it */}
      {stats.length > 1 && (
        <dl
          className={`grid grid-cols-2 border-y border-line ${
            stats.length >= 4 ? 'sm:grid-cols-4' : stats.length === 3 ? 'sm:grid-cols-3' : ''
          }`}
        >
          {stats.map((stat, index) => (
            <div
              key={stat.key}
              // Number shown above its label, which stays the <dt>. In column-reverse,
              // justify-end pins both to the top when a neighbour's label wraps.
              className={`flex flex-col-reverse justify-end gap-1 py-5 sm:px-6 ${
                index > 0 ? 'sm:border-l sm:border-line' : ''
              } ${index % 2 === 1 ? 'border-l border-line pl-4' : ''} ${
                index >= 2 ? 'border-t border-line sm:border-t-0' : ''
              }`}
            >
              <dt className="panel-label">{stat.label}</dt>
              <dd className="text-3xl font-extrabold tabular-nums text-brand-strong sm:text-4xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="pb-6">
        {hasBody && (
          <ProfileSection id="kinh-nghiem" label="Kinh nghiệm">
            <div className="prose max-w-3xl">{children}</div>
          </ProfileSection>
        )}

        {certifications.length > 0 && (
          <ProfileSection
            id="chung-chi"
            label="Chứng chỉ"
            meta={certCount > 0 ? `${certCount} chứng chỉ chuyên môn` : null}
          >
            <ul className="grid gap-3 sm:grid-cols-2">
              {visibleCerts.map((cert) => (
                <CertificationItem key={cert.name} cert={cert} />
              ))}
            </ul>
            {foldedCerts.length > 0 && (
              <details className="group mt-3">
                <summary className="action-btn-secondary action-btn-sm cursor-pointer list-none">
                  <span className="faq-marker" aria-hidden="true" /> Xem thêm {foldedCerts.length}{' '}
                  chứng chỉ
                </summary>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {foldedCerts.map((cert) => (
                    <CertificationItem key={cert.name} cert={cert} />
                  ))}
                </ul>
              </details>
            )}
          </ProfileSection>
        )}

        {quotes.length > 0 && (
          <ProfileSection id="hoc-vien" label="Học viên nói gì">
            <div className="grid gap-4 md:grid-cols-2">
              {quotes.map((t) => (
                <figure key={t.quote} className="surface-panel flex flex-col p-5 sm:p-6">
                  <p className="text-sm tracking-widest text-yellow-500">
                    <span aria-hidden="true">
                      {'★'.repeat(t.rating)}
                      <span className="text-fg-subtle opacity-40">{'★'.repeat(5 - t.rating)}</span>
                    </span>
                    <span className="sr-only">{t.rating}/5</span>
                  </p>
                  <blockquote className="mt-3 flex-1 text-base leading-relaxed text-fg-prose">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 border-t border-line pt-4 text-sm">
                    <span className="font-bold text-fg">{t.author}</span>
                    {t.role && <span className="block text-fg-subtle">{t.role}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </ProfileSection>
        )}

        {authorPosts.length > 0 && (
          <ProfileSection
            id="bai-viet"
            label="Bài viết"
            meta={`${authorPosts.length} bài trên VNTechies`}
          >
            <PostList posts={authorPosts.slice(0, RECENT_POSTS)} />
            {authorPosts.length > RECENT_POSTS && (
              <details className="group mt-3">
                <summary className="action-btn-secondary action-btn-sm cursor-pointer list-none">
                  <span className="faq-marker" aria-hidden="true" /> Xem thêm{' '}
                  {authorPosts.length - RECENT_POSTS} bài
                </summary>
                <div className="mt-3">
                  <PostList posts={authorPosts.slice(RECENT_POSTS)} />
                </div>
              </details>
            )}
          </ProfileSection>
        )}
      </div>

      {isMentor && (
        <section
          aria-labelledby="hoc-cung-mentor"
          className="surface-brand mb-16 grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr),auto]"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em]">{'// Học cùng mentor'}</p>
            <h2 id="hoc-cung-mentor" className="panel-heading mt-3 !text-brand-on">
              Học trực tiếp với {name} và đội ngũ mentor VNTechies
            </h2>
            {courses.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Khóa học có mentor tham gia">
                {courses.map((course) => (
                  <li key={course.href}>
                    <Link
                      href={course.href}
                      title={course.title}
                      className="inline-flex border border-brand-on/40 px-2 py-0.5 text-xs font-bold transition-colors hover:bg-brand-on hover:text-brand"
                    >
                      {course.code}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/courses/register" className="action-btn-inverse">
              Nhận tư vấn lộ trình →
            </Link>
            <Link href="/courses" className="action-btn-on-brand">
              Xem khóa học
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
