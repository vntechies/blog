import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { MDXLayoutRenderer } from '@/components/MDXComponents'
import { formatSlug, getAllFilesFrontMatter, getFileBySlug, getFiles } from '@/lib/mdx'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import { premiumCatalog } from '@/data/courseCatalog'
import { breadcrumbList, organization } from '@/lib/schema'
import { authorOgImagePath, normalizeCertifications } from '@/lib/author-profile.mjs'

const DEFAULT_LAYOUT = 'AuthorLayout'
const RECENT_POSTS = 5

export async function getStaticPaths() {
  const posts = getFiles('authors')
  return {
    paths: posts.map((p) => ({
      params: {
        slug: formatSlug(p).split('/'),
      },
    })),
    fallback: false,
  }
}

// Premium courses whose introduction lists this author as a mentor, in catalog order
async function coursesMentoredBy(slug) {
  const courses = await getAllFilesFrontMatter('courses')
  return premiumCatalog
    .map((entry) => {
      const course = courses.find((c) => c.slug === entry.slug)
      if (!course || !(course.mentors || []).includes(slug)) return null
      return { code: entry.code, title: course.title, href: `/courses/${entry.slug}` }
    })
    .filter(Boolean)
}

export async function getStaticProps({ params }) {
  const slug = params.slug.join('/')
  const authorDetails = await getFileBySlug('authors', slug)

  const file = ['md', 'mdx']
    .map((ext) => path.join(process.cwd(), 'data', 'authors', `${slug}.${ext}`))
    .find((candidate) => fs.existsSync(candidate))
  const hasBody = matter(fs.readFileSync(file, 'utf8')).content.trim().length > 0

  const allPosts = await getAllFilesFrontMatter('blog')
  const authorPosts = allPosts.filter((post) => post.authors?.includes(slug))

  // Profile cards exist only for mentors (scripts/generate-author-og.mjs)
  const ogPath = authorOgImagePath(slug)
  const ogImage = fs.existsSync(path.join(process.cwd(), 'public', ogPath)) ? ogPath : null

  return {
    props: {
      authorDetails,
      authorPosts: authorPosts.slice(0, RECENT_POSTS).map(({ slug, title, date }) => ({
        slug,
        title,
        date,
      })),
      totalPostsCount: authorPosts.length,
      slug,
      hasBody,
      ogImage,
      courses: authorDetails.frontMatter.isMentor ? await coursesMentoredBy(slug) : [],
    },
  }
}

const absolute = (url) => (url.startsWith('http') ? url : `${siteMetadata.siteUrl}${url}`)

export default function AuthorPage({
  authorDetails,
  authorPosts,
  totalPostsCount,
  slug,
  hasBody,
  ogImage,
  courses,
}) {
  const { mdxSource, frontMatter } = authorDetails
  const {
    name,
    occupation,
    company,
    bio,
    avatar,
    facebook,
    linkedin,
    github,
    website,
    url,
    highlights = [],
    certifications = [],
  } = frontMatter

  const authorUrl = `${siteMetadata.siteUrl}/authors/${slug}`
  const sameAs = [linkedin, github, facebook, website, url].filter(Boolean)
  const role = [occupation, company && `tại ${company}`].filter(Boolean).join(' ')
  const credentials = normalizeCertifications(certifications).filter((c) => c.kind === 'technical')

  const description =
    bio ||
    (highlights.length
      ? `${name} – ${role}. ${highlights.join(' · ')}.`
      : `Tìm hiểu về ${name}${role ? `, ${role}` : ''} trên VNTechies.`)

  const person = {
    '@type': 'Person',
    '@id': `${authorUrl}#person`,
    name,
    url: authorUrl,
    ...(occupation ? { jobTitle: occupation } : {}),
    ...(avatar ? { image: absolute(avatar) } : {}),
    ...(company ? { worksFor: { '@type': 'Organization', name: company } } : {}),
    ...(frontMatter.isMentor ? { affiliation: organization() } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(credentials.length
      ? {
          hasCredential: credentials.map((c) => ({
            '@type': 'EducationalOccupationalCredential',
            name: c.name,
            credentialCategory: 'certification',
            ...(c.issuer ? { recognizedBy: { '@type': 'Organization', name: c.issuer } } : {}),
          })),
        }
      : {}),
  }

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: authorUrl,
      name: `${name} | ${siteMetadata.siteName}`,
      mainEntity: person,
    },
    breadcrumbList([
      { name: 'Trang chủ', item: siteMetadata.siteUrl },
      { name: 'Đội ngũ', item: `${siteMetadata.siteUrl}/about` },
      { name },
    ]),
  ]

  return (
    <>
      <PageSEO
        title={`${name}${occupation ? ` – ${occupation}` : ''} | ${siteMetadata.siteName}`}
        description={description}
        image={ogImage || undefined}
        structuredData={structuredData}
        noindex={slug === 'default'}
      />
      <MDXLayoutRenderer
        layout={frontMatter.layout || DEFAULT_LAYOUT}
        mdxSource={mdxSource}
        frontMatter={frontMatter}
        authorPosts={authorPosts}
        totalPostsCount={totalPostsCount}
        hasBody={hasBody}
        ogImage={ogImage}
        courses={courses}
      />
    </>
  )
}
