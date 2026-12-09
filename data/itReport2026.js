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
  // Follow-up articles of the series, listed on the download page.
  topicArticles: [
    {
      slug: 'luong-it-viet-nam-2026',
      title: 'Lương IT Việt Nam 2026: theo kinh nghiệm, vai trò và thành phố',
    },
    {
      slug: 'nhu-cau-data-ai-ml-2026',
      title: 'Data/AI/ML: từ 6% lên 18,1% việc làm IT trong 10 quý',
    },
    {
      slug: 'luong-ky-su-viet-nam-so-voi-khu-vuc',
      title: 'Kỹ sư Việt Nam 13.822 USD/năm: so với Singapore, Indonesia và khu vực',
    },
    {
      slug: 'ky-nang-it-2026-ai',
      title: 'Kỹ năng IT 2026: cái gì tăng, cái gì giảm, và AI thay đổi gì',
    },
    {
      slug: 'lo-trinh-nghe-nghiep-it-2027',
      title:
        'Lộ trình nghề nghiệp IT 2027: theo cấp độ, 7 hướng chuyển vai trò và kế hoạch 90 ngày',
    },
    {
      slug: 'tuyen-dung-it-2026',
      title: 'Tin tuyển IT giảm 16,4% nhưng ý định tuyển vẫn 64%: đọc thế nào cho đúng',
    },
  ],
  // Deployed Apps Script web app (see scripts/apps-script/bao-cao-it-2026.md).
  // NEXT_PUBLIC_REPORT_LEAD_URL, when set at build time, overrides the default below.
  // The default is the URL of the web-app deployment: after editing the script, use
  // "Manage deployments → New version" so the URL stays the same.
  leadEndpoint:
    process.env.NEXT_PUBLIC_REPORT_LEAD_URL ||
    'https://script.google.com/macros/s/AKfycbxDmc-b6RfW7Mk7byf-5BJeWM-eJ_HCywPdDoEJOEjdl-KhY_g5ePa32EadKEdVbVEw/exec',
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
