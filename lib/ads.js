import { premiumCatalog } from '@/data/courseCatalog'

// Pages that sell a course carry no ads. Free lessons and blog posts keep them.
const AD_FREE_PATHS = new Set([
  '/courses',
  '/courses/register',
  '/pricing',
  ...premiumCatalog.map((course) => `/courses/${course.slug}`),
])

export function isAdFree(asPath = '') {
  const path = asPath.split(/[?#]/)[0].replace(/(.)\/$/, '$1')
  return AD_FREE_PATHS.has(path)
}
