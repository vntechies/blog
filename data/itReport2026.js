// Báo cáo "Thị trường IT Việt Nam 2026" — the one place that describes the report funnel.
// Replacing the PDF means replacing the file (same name) and bumping `version`.
const itReport2026 = {
  formName: 'bao_cao_it_2026',
  version: '2026-12',
  pages: 27,
  fileName: 'vntechies-bao-cao-thi-truong-it-2026.pdf',
  pdfPath: '/static/docs/vntechies-bao-cao-thi-truong-it-2026.pdf',
  articleSlug: 'thi-truong-it-viet-nam-2026',
  articlePath: '/blog/thi-truong-it-viet-nam-2026',
  registerPath: '/bao-cao/thi-truong-it-2026',
  downloadPath: '/bao-cao/thi-truong-it-2026/tai-ve',
  ogImage: '/static/images/assets/bao-cao-it-2026/og-image-1200x630.png',
  // Deployed Apps Script web app (see scripts/apps-script/bao-cao-it-2026.md).
  // Read at build time. Empty means every submit takes the fallback path and no lead is saved.
  leadEndpoint: process.env.NEXT_PUBLIC_REPORT_LEAD_URL || '',
  consultMessengerUrl: 'https://m.me/vntechies?ref=tuvan-web-bao-cao-it26',
  // The block hides itself from `hideFrom` on, judged by the visitor's own clock.
  nextClass: {
    name: 'AWS Data Engineer (DEA-C01)',
    startsOn: '21/12/2026',
    href: '/courses/aws/dea/gioi-thieu',
    hideFrom: [2026, 12, 22],
  },
}

export const reportPdfHref = `${itReport2026.pdfPath}?v=${itReport2026.version}`

export default itReport2026
