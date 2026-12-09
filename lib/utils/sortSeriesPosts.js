// A series that gives every post a numeric `seriesOrder` frontmatter field is read
// in that order. Any other series keeps the order it came in (newest first).
export default function sortSeriesPosts(posts) {
  if (!posts.every((post) => Number.isFinite(post.seriesOrder))) return posts
  return [...posts].sort((a, b) => a.seriesOrder - b.seriesOrder)
}
