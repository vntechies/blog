// node --test lib/utils/sortSeriesPosts.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import sortSeriesPosts from './sortSeriesPosts.js'

const slugs = (posts) => posts.map((post) => post.slug)

test('a fully numbered series is read in that order', () => {
  const posts = [
    { slug: 'c', seriesOrder: 3 },
    { slug: 'a', seriesOrder: 1 },
    { slug: 'b', seriesOrder: 2 },
  ]
  assert.deepEqual(slugs(sortSeriesPosts(posts)), ['a', 'b', 'c'])
  assert.deepEqual(slugs(posts), ['c', 'a', 'b'])
})

test('a series with any unnumbered post keeps its incoming order', () => {
  assert.deepEqual(slugs(sortSeriesPosts([{ slug: 'new' }, { slug: 'old' }])), ['new', 'old'])
  const mixed = [{ slug: 'new' }, { slug: 'old', seriesOrder: 1 }]
  assert.deepEqual(slugs(sortSeriesPosts(mixed)), ['new', 'old'])
})
