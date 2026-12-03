// Shared by layouts/AuthorLayout.js (webpack) and scripts/generate-author-og.mjs (plain
// Node), so it stays dependency-free ESM: no path aliases, no fs, no React.

export const authorOgImagePath = (slug) => `/static/images/ogps/authors/${slug}.png`

export const yearsOfExperience = (startYear, now = new Date()) => {
  const year = Number(startYear)
  if (!Number.isFinite(year) || year <= 0) return null
  const years = now.getFullYear() - year
  return years > 0 ? years : null
}

const toNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

// Issuer: matched in order, first hit wins. `tile` is the short mark shown beside a
// certificate in the list.
const ISSUERS = [
  { test: /authorized instructor|academy (certified )?educator/i, name: 'AWS', tile: 'AWS' },
  { test: /\baws\b|amazon/i, name: 'AWS', tile: 'AWS' },
  { test: /kubernetes|\bck[ads]\b/i, name: 'CNCF', tile: 'K8S' },
  { test: /google cloud|\bgcp\b/i, name: 'Google Cloud', tile: 'GCP' },
  { test: /azure|microsoft|\bmcs[ae]\b/i, name: 'Microsoft', tile: 'MS' },
  { test: /hashicorp|terraform|vault/i, name: 'HashiCorp', tile: 'HC' },
  { test: /oracle/i, name: 'Oracle', tile: 'OCI' },
  { test: /alibaba/i, name: 'Alibaba Cloud', tile: 'ALI' },
  { test: /cisco|ccna/i, name: 'Cisco', tile: 'CSCO' },
  { test: /lpic|linux professional/i, name: 'Linux Professional Institute', tile: 'LPI' },
  { test: /fortinet|\bnse\d/i, name: 'Fortinet', tile: 'NSE' },
  { test: /vmware/i, name: 'VMware', tile: 'VMW' },
  { test: /\bpmi\b/i, name: 'PMI', tile: 'PMI' },
  { test: /isc2/i, name: 'ISC2', tile: 'ISC2' },
  { test: /devsecops/i, name: 'Practical DevSecOps', tile: 'CDP' },
  { test: /information technology engineer/i, name: 'IPA Japan', tile: 'IPA' },
  { test: /japanese-language|jlpt/i, name: 'JLPT', tile: 'JP' },
  { test: /toeic|ielts|toefl/i, name: 'ETS', tile: 'EN' },
  { test: /well-architected/i, name: 'AWS', tile: 'AWS' },
]

// Language tests and training badges are listed but kept out of the certificate count,
// so the headline number only counts proctored technical exams.
const KINDS = [
  {
    test: /japanese-language|jlpt|toeic|ielts|toefl/i,
    kind: 'language',
    label: 'Ngoại ngữ',
    rank: 9,
  },
  {
    test: /well-architected proficient|aws partner:|aws knowledge:|\bcandidate\b/i,
    kind: 'badge',
    label: 'Huy hiệu đào tạo',
    rank: 8,
  },
]

// Lower rank = shown first. Teaching credentials lead because this is a training site;
// the hands-on Kubernetes exams sit with the specialty tier.
const LEVELS = [
  { test: /authorized instructor|academy (certified )?educator/i, level: 'Instructor', rank: 0 },
  { test: /expert/i, level: 'Expert', rank: 1 },
  { test: /lpic-1/i, level: 'Associate', rank: 3 },
  { test: /professional/i, level: 'Professional', rank: 1 },
  { test: /specialty|specialist|\bcks\b/i, level: 'Specialty', rank: 2 },
  { test: /\bcka\b|kubernetes administrator/i, level: 'Specialty', rank: 2 },
  { test: /associate|\bccna\b|\bmcsa\b/i, level: 'Associate', rank: 3 },
  { test: /practitioner|fundamentals?|foundation/i, level: 'Foundational', rank: 4 },
]

const ISSUER_ORDER = ['AWS', 'CNCF', 'Google Cloud', 'Microsoft', 'HashiCorp', 'Oracle']

// Short labels for the profile card, where a full exam name does not fit
const SHORT_NAMES = [
  [/authorized instructor/i, 'AWS Authorized Instructor'],
  [/academy (certified )?educator/i, 'AWS Academy Educator'],
  [/aws.*solutions? architect.*professional/i, 'AWS SA Professional'],
  [/aws.*devops engineer.*professional/i, 'AWS DevOps Professional'],
  [/aws.*advanced networking/i, 'AWS Networking Specialty'],
  [/aws.*security.*specialty/i, 'AWS Security Specialty'],
  [/aws.*database.*specialty/i, 'AWS Database Specialty'],
  [/aws.*machine learning engineer/i, 'AWS ML Engineer'],
  [/aws.*data engineer/i, 'AWS Data Engineer'],
  [/aws.*solutions? architect.*associate/i, 'AWS SA Associate'],
  [/aws.*developer/i, 'AWS Developer Associate'],
  [/aws.*sysops/i, 'AWS SysOps Associate'],
  [/aws.*ai practitioner/i, 'AWS AI Practitioner'],
  [/\bcks\b|kubernetes security/i, 'CKS'],
  [/\bcka\b|kubernetes administrator/i, 'CKA'],
  [/google cloud.*professional.*architect/i, 'GCP Professional Architect'],
  [/google cloud.*associate.*engineer/i, 'GCP Associate Engineer'],
  [/azure solution architect expert/i, 'Azure Architect Expert'],
  [/oracle.*architect professional/i, 'OCI Architect Professional'],
  [/terraform associate/i, 'Terraform Associate'],
  [/vault associate/i, 'Vault Associate'],
  [/\bccna\b|cisco certified network associate/i, 'CCNA'],
  [/devsecops professional/i, 'Certified DevSecOps Pro'],
]

const pick = (rules, name) => rules.find((rule) => rule.test.test(name))

export function classifyCertification(entry) {
  const cert = typeof entry === 'string' ? { name: entry } : { ...entry }
  const name = String(cert.name || '').trim()
  const issuer = pick(ISSUERS, name) || { name: '', tile: 'CERT' }
  const kind = pick(KINDS, name)
  const level = kind
    ? { level: kind.label, rank: kind.rank }
    : pick(LEVELS, name) || { level: '', rank: 5 }
  const short = cert.short || (SHORT_NAMES.find(([test]) => test.test(name)) || [])[1] || name

  return {
    name,
    short,
    proof: cert.proof || null,
    issuer: issuer.name,
    tile: issuer.tile,
    kind: kind ? kind.kind : 'technical',
    level: level.level,
    rank: level.rank,
  }
}

const issuerIndex = (issuer) => {
  const index = ISSUER_ORDER.indexOf(issuer)
  return index === -1 ? ISSUER_ORDER.length : index
}

// Strongest first: teaching credentials, then Expert/Professional, Specialty,
// Associate, Foundational, then language tests. Ties keep the author's own order.
export function normalizeCertifications(list = []) {
  return (Array.isArray(list) ? list : [])
    .map((entry, index) => ({ ...classifyCertification(entry), index }))
    .filter((cert) => cert.name)
    .sort(
      (a, b) =>
        a.rank - b.rank || issuerIndex(a.issuer) - issuerIndex(b.issuer) || a.index - b.index
    )
    .map(({ index, ...cert }) => cert)
}

export const technicalCertCount = (certs) => certs.filter((c) => c.kind === 'technical').length

const formatCount = (value) => value.toLocaleString('vi-VN')

// Facts for the stats strip, strongest signal first; empty ones are dropped.
export function profileStats({ startYear, studentCount, certifications = [], postCount }, now) {
  const years = yearsOfExperience(startYear, now)
  const students = toNumber(studentCount)
  const certs = technicalCertCount(certifications)
  const posts = toNumber(postCount)

  return [
    years && { key: 'years', value: `${years}+`, label: 'Năm kinh nghiệm', weight: years },
    students && {
      key: 'students',
      value: `${formatCount(students)}+`,
      label: 'Học viên đã hướng dẫn',
      weight: students,
    },
    certs && { key: 'certs', value: String(certs), label: 'Chứng chỉ chuyên môn', weight: certs },
    posts && { key: 'posts', value: String(posts), label: 'Bài viết kỹ thuật', weight: posts },
  ].filter(Boolean)
}

// The card has room for three numbers. Small counts read as weakness on a CV, so a
// stat only makes the card when it clears its bar.
const CARD_MINIMUM = { years: 1, students: 50, certs: 2, posts: 5 }

export function cardStats(stats) {
  return stats.filter((stat) => stat.weight >= CARD_MINIMUM[stat.key]).slice(0, 3)
}

// "5 | quote | author" or "★★★★★ | quote | author – role"
export function parseTestimonial(raw) {
  const [ratingPart = '', quote = '', author = 'Học viên'] = String(raw)
    .split('|')
    .map((part) => part.trim())
  const stars = (ratingPart.match(/★/g) || []).length
  const rating = Math.max(0, Math.min(5, stars || parseInt(ratingPart, 10) || 5))
  const [authorName, ...roleParts] = author.split(/\s+[–-]\s+/)
  return { rating, quote, author: authorName, role: roleParts.join(' – ') }
}
