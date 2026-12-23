// AWS Certification facts for /aws-certification-paths. Every number here comes from the
// AWS page in `official` (or the exam guide in `guide`); re-check them when AWS announces
// a new exam version, then update UPDATED_AT. Beta figures are the beta exam's, which AWS
// changes at general availability.

export const UPDATED_AT = '2026-12-04'

export const LEVELS = {
  foundational: {
    label: 'Foundational',
    blurb: 'Khái niệm nền tảng, không cần kinh nghiệm kỹ thuật',
  },
  business: {
    label: 'Business',
    blurb: 'Dành cho người dẫn dắt dự án AI, không cần viết code',
  },
  associate: {
    label: 'Associate',
    blurb: 'Theo vai trò, khoảng 1 năm làm thực tế trên AWS',
  },
  professional: {
    label: 'Professional',
    blurb: 'Thiết kế và vận hành hệ thống phức tạp, nhiều năm kinh nghiệm',
  },
  specialty: {
    label: 'Specialty',
    blurb: 'Chuyên sâu một mảng: bảo mật, mạng',
  },
}

export const LEVEL_ORDER = ['foundational', 'business', 'associate', 'professional', 'specialty']

const AWS_CERT = 'https://aws.amazon.com/certification'
const GUIDES = 'https://docs.aws.amazon.com/aws-certification/latest'

// minutes, questions and passing (scaled 100-1000) are per the official page.
// price is the standard fee in USD; betaPrice applies only while the exam is in beta.
// since: first day of this version. gaDate: beta ends. retires: last day to sit it.
export const exams = [
  {
    code: 'CLF-C02',
    name: 'AWS Certified Cloud Practitioner',
    short: 'Cloud Practitioner',
    level: 'foundational',
    logo: '/courses/aws/logos/clf.png',
    minutes: 90,
    questions: 65,
    passing: 700,
    price: 100,
    summary: 'Khái niệm cloud, dịch vụ cốt lõi, bảo mật, chi phí và mô hình hỗ trợ của AWS.',
    audience: 'Người mới, sales, quản lý, sinh viên',
    official: `${AWS_CERT}/certified-cloud-practitioner/`,
    course: '/courses/aws/clf/gioi-thieu',
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-cloud-practitioner',
        label: 'Hướng dẫn ôn thi CLF-C02',
      },
    ],
  },
  {
    code: 'AIF-C01',
    name: 'AWS Certified AI Practitioner',
    short: 'AI Practitioner',
    level: 'foundational',
    logo: '/courses/aws/logos/aif.png',
    minutes: 90,
    questions: 65,
    passing: 700,
    price: 100,
    summary: 'Khái niệm AI, machine learning và generative AI, cùng các dịch vụ AI của AWS.',
    audience: 'Người làm việc với sản phẩm AI, kể cả không code',
    official: `${AWS_CERT}/certified-ai-practitioner/`,
    course: '/courses/aws/aif/gioi-thieu',
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-ai-practitioner',
        label: 'Kinh nghiệm thi AIF (2024)',
      },
    ],
  },
  {
    code: 'AIB-C01',
    name: 'AWS Certified AI Business Strategist',
    short: 'AI Business Strategist',
    level: 'business',
    minutes: 170,
    questions: 85,
    passing: 700,
    price: 100,
    betaPrice: 50,
    since: '2026-09-29',
    beta: true,
    summary:
      'Chiến lược AI, tạo giá trị kinh doanh và quản trị AI có trách nhiệm. Không yêu cầu code hay triển khai trên AWS.',
    audience: 'Quản lý, product, tư vấn dẫn dắt việc áp dụng AI',
    official: `${AWS_CERT}/certified-ai-business-strategist/`,
    guide: `${GUIDES}/ai-business-strategist-01/ai-business-strategist-01.html`,
    note: 'Đang beta: 170 phút, 85 câu. Bản chính thức có thể ngắn hơn.',
  },
  {
    code: 'SAA-C03',
    name: 'AWS Certified Solutions Architect – Associate',
    short: 'Solutions Architect Associate',
    level: 'associate',
    logo: '/courses/aws/logos/saa.png',
    minutes: 130,
    questions: 65,
    passing: 720,
    price: 150,
    summary: 'Thiết kế kiến trúc bảo mật, bền vững, hiệu năng cao và tối ưu chi phí trên AWS.',
    audience: 'Solutions architect, kỹ sư cloud, developer muốn hiểu kiến trúc',
    official: `${AWS_CERT}/certified-solutions-architect-associate/`,
    guide: `${GUIDES}/solutions-architect-associate-03/solutions-architect-associate-03.html`,
    course: '/courses/aws/saa/gioi-thieu',
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-solutions-architect-associate',
        label: 'Kinh nghiệm thi SAA-C03',
      },
    ],
  },
  {
    code: 'DVA-C03',
    name: 'AWS Certified Developer – Associate',
    short: 'Developer Associate',
    level: 'associate',
    logo: '/courses/aws/logos/dva.png',
    minutes: 130,
    questions: 65,
    passing: 720,
    price: 150,
    since: '2026-12-01',
    replaces: 'DVA-C02',
    summary:
      'Phát triển, bảo mật, kiểm thử và triển khai ứng dụng trên AWS. Bản C03 thêm công cụ AI hỗ trợ lập trình và bảo mật cho ứng dụng AI.',
    audience: 'Developer, kỹ sư phần mềm làm việc với AWS',
    official: `${AWS_CERT}/certified-developer-associate/`,
    guide: `${GUIDES}/developer-associate-03/developer-associate-03.html`,
    course: '/courses/aws/dva/gioi-thieu',
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-developer-associate',
        label: 'Kinh nghiệm thi DVA (2021, bản cũ)',
      },
    ],
  },
  {
    code: 'SOA-C03',
    name: 'AWS Certified CloudOps Engineer – Associate',
    short: 'CloudOps Engineer Associate',
    level: 'associate',
    logo: '/courses/aws/logos/soa.png',
    minutes: 130,
    questions: 65,
    passing: 720,
    price: 150,
    since: '2025-09-30',
    replaces: 'SOA-C02',
    summary:
      'Vận hành, giám sát, tự động hoá và xử lý sự cố hệ thống trên AWS, gồm cả container. Trước đây là SysOps Administrator.',
    audience: 'System admin, kỹ sư vận hành, DevOps',
    official: `${AWS_CERT}/certified-cloudops-engineer-associate/`,
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-sysops-associate',
        label: 'Kinh nghiệm thi SysOps (2021, bản cũ)',
      },
    ],
  },
  {
    code: 'DEA-C01',
    name: 'AWS Certified Data Engineer – Associate',
    short: 'Data Engineer Associate',
    level: 'associate',
    logo: '/courses/aws/logos/dea.png',
    minutes: 130,
    questions: 65,
    passing: 720,
    price: 150,
    summary: 'Thu thập, biến đổi, lưu trữ và quản trị dữ liệu, xây pipeline dữ liệu trên AWS.',
    audience: 'Data engineer, data architect',
    official: `${AWS_CERT}/certified-data-engineer-associate/`,
    course: '/courses/aws/dea/gioi-thieu',
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-data-engineer-associate',
        label: 'Hướng dẫn ôn thi DEA-C01',
      },
    ],
  },
  {
    code: 'MLA-C02',
    name: 'AWS Certified Machine Learning Engineer – Associate',
    short: 'ML Engineer Associate',
    level: 'associate',
    logo: '/courses/aws/logos/mle.png',
    minutes: 170,
    questions: 85,
    passing: null,
    price: 150,
    betaPrice: 75,
    since: '2026-09-29',
    gaDate: '2027-01-14',
    beta: true,
    replaces: 'MLA-C01',
    summary:
      'Xây dựng, triển khai và vận hành mô hình ML trên AWS. Bản C02 thêm generative AI, agentic AI và mô hình nền tảng.',
    audience: 'ML engineer, MLOps engineer',
    official: `${AWS_CERT}/certified-machine-learning-engineer-associate/`,
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-machine-learning-engineer-associate',
        label: 'Kinh nghiệm thi MLA (2024, bản C01)',
      },
    ],
    note: 'Beta bằng tiếng Anh. Bản chính thức mở cho mọi ngôn ngữ từ 14/01/2027.',
  },
  {
    code: 'SAP-C03',
    name: 'AWS Certified Solutions Architect – Professional',
    short: 'Solutions Architect Professional',
    level: 'professional',
    logo: '/courses/aws/logos/sap.png',
    minutes: 180,
    questions: 75,
    passing: 750,
    price: 300,
    since: '2026-11-17',
    replaces: 'SAP-C02',
    summary:
      'Thiết kế giải pháp phức tạp, đa tài khoản, migration và tối ưu. Bản C03 thêm GenAI, agentic AI, resilience engineering và cloud-native patterns.',
    audience: 'Solutions architect nhiều năm kinh nghiệm',
    official: `${AWS_CERT}/certified-solutions-architect-professional/`,
    guide: `${GUIDES}/solutions-architect-professional-03/solutions-architect-professional-03.html`,
    posts: [
      {
        href: '/blog/aws-certs/kinh-nghiem-thi-chung-chi-aws-certified-solutions-architect-professional-sap-c01',
        label: 'Kinh nghiệm thi SAP (2022, bản C01)',
      },
    ],
  },
  {
    code: 'DOP-C02',
    name: 'AWS Certified DevOps Engineer – Professional',
    short: 'DevOps Engineer Professional',
    level: 'professional',
    logo: '/courses/aws/logos/dop.png',
    minutes: 180,
    questions: 75,
    passing: 750,
    price: 300,
    summary: 'CI/CD, hạ tầng bằng code, giám sát, xử lý sự cố và tự động hoá ở quy mô lớn.',
    audience: 'DevOps engineer, kỹ sư vận hành nhiều kinh nghiệm',
    official: `${AWS_CERT}/certified-devops-engineer-professional/`,
  },
  {
    code: 'AIP-C01',
    name: 'AWS Certified Generative AI Developer – Professional',
    short: 'Generative AI Developer Professional',
    level: 'professional',
    minutes: 180,
    questions: 75,
    passing: 750,
    price: 300,
    summary:
      'Tích hợp foundation model, RAG, bảo mật và quản trị AI, vận hành ứng dụng generative AI trên AWS.',
    audience: 'Developer xây ứng dụng GenAI ở môi trường production',
    official: `${AWS_CERT}/certified-generative-ai-developer-professional/`,
    guide: `${GUIDES}/ai-professional-01/ai-professional-01.html`,
  },
  {
    code: 'SCS-C03',
    name: 'AWS Certified Security – Specialty',
    short: 'Security Specialty',
    level: 'specialty',
    logo: '/courses/aws/logos/scs.png',
    minutes: 170,
    questions: 65,
    passing: 750,
    price: 300,
    since: '2025-12-02',
    replaces: 'SCS-C02',
    summary:
      'Phát hiện, ứng phó sự cố, bảo mật hạ tầng, IAM và bảo vệ dữ liệu. Bản C03 thêm bảo mật cho AI/ML.',
    audience: 'Kỹ sư và kiến trúc sư bảo mật',
    official: `${AWS_CERT}/certified-security-specialty/`,
    guide: `${GUIDES}/security-specialty-03/security-specialty-03.html`,
  },
  {
    code: 'ANS-C01',
    name: 'AWS Certified Advanced Networking – Specialty',
    short: 'Advanced Networking Specialty',
    level: 'specialty',
    logo: '/courses/aws/logos/ans.png',
    minutes: 170,
    questions: 65,
    passing: 750,
    price: 300,
    retires: '2026-12-31',
    summary: 'Thiết kế và vận hành mạng hybrid, kết nối và bảo mật mạng quy mô lớn trên AWS.',
    audience: 'Kỹ sư mạng, network architect',
    official: `${AWS_CERT}/certified-advanced-networking-specialty/`,
    note: 'AWS ngừng tổ chức thi sau 31/12/2026. Chứng chỉ đã đạt vẫn có hiệu lực đủ 3 năm.',
  },
]

export const examByCode = Object.fromEntries(exams.map((exam) => [exam.code, exam]))

// VNTechies programs that go deeper than one exam, suggested per role
export const programs = {
  devops: { href: '/courses/devops/gioi-thieu', label: 'DevOps Engineer Bootcamp (VDE-C01)' },
  data: {
    href: '/courses/data-engineer-bootcamp/gioi-thieu',
    label: 'Data Engineer Bootcamp (VDT-C01)',
  },
  genai: {
    href: '/courses/genai-engineer-bootcamp/gioi-thieu',
    label: 'GenAI Engineer Bootcamp (VGE-C01)',
  },
}

const OPTIONAL_FOR_IT = 'Tuỳ chọn nếu đã có nền IT'
const REPLACES_MLS = 'Thay cho MLS-C01, đã nghỉ hưu 31/03/2026'

const clf = { code: 'CLF-C02', optional: true, note: OPTIONAL_FOR_IT }
const aifOptional = { code: 'AIF-C01', optional: true, note: 'Tuỳ chọn, nên có khi làm cùng AI' }

// Paths follow AWS's role-based certification paths. Exams AWS has retired are dropped;
// where the retired ML Specialty was the last step, the current Professional AI exam
// takes its place and says so.
export const roleGroups = [
  {
    id: 'bat-dau',
    label: 'Getting Started',
    roles: [
      {
        id: 'nguoi-moi',
        title: 'Cloud Beginner',
        subtitle: 'Người mới: sinh viên, người chuyển ngành',
        description:
          'Chưa có kinh nghiệm IT hoặc cloud. Đi từ khái niệm nền tảng, rồi lên SAA-C03 để có nền kiến trúc dùng được cho hầu hết vai trò cloud.',
        steps: [{ code: 'CLF-C02' }, { ...aifOptional }, { code: 'SAA-C03' }],
      },
      {
        id: 'kinh-doanh',
        title: 'Business & Management',
        subtitle: 'Sales, marketing, quản lý dự án',
        description:
          'Không cần viết code. Hiểu cloud và AI đủ để làm việc cùng đội kỹ thuật, sau đó chứng minh năng lực dẫn dắt dự án AI.',
        steps: [{ code: 'CLF-C02' }, { code: 'AIF-C01' }, { code: 'AIB-C01' }],
      },
    ],
  },
  {
    id: 'kien-truc',
    label: 'Architect',
    roles: [
      {
        id: 'solutions-architect',
        title: 'Solutions Architect',
        subtitle: 'Kiến trúc sư giải pháp',
        description:
          'Thiết kế, phát triển và quản lý hạ tầng cloud, làm việc với DevOps để đưa ứng dụng lên cloud.',
        steps: [
          clf,
          aifOptional,
          { code: 'SAA-C03' },
          { code: 'SAP-C03' },
          { code: 'SCS-C03', note: 'Chuyên sâu' },
        ],
      },
      {
        id: 'application-architect',
        title: 'Application Architect',
        subtitle: 'Kiến trúc sư ứng dụng',
        description:
          'Thiết kế kiến trúc ứng dụng từ giao diện, middleware đến hạ tầng, đảm bảo hệ thống mở rộng được, tin cậy và dễ quản lý.',
        steps: [
          clf,
          aifOptional,
          { code: 'SAA-C03' },
          { code: 'DVA-C03' },
          { code: 'DOP-C02' },
          { code: 'SAP-C03', note: 'Chuyên sâu' },
        ],
      },
    ],
  },
  {
    id: 'phat-trien',
    label: 'Developer',
    roles: [
      {
        id: 'software-engineer',
        title: 'Software / Full-stack Engineer',
        subtitle: 'Kỹ sư phát triển phần mềm',
        description: 'Phát triển, xây dựng và bảo trì phần mềm trên nhiều nền tảng và thiết bị.',
        steps: [clf, aifOptional, { code: 'SAA-C03' }, { code: 'DVA-C03' }, { code: 'DOP-C02' }],
      },
    ],
  },
  {
    id: 'van-hanh',
    label: 'Operations',
    roles: [
      {
        id: 'systems-admin',
        title: 'Systems Administrator',
        subtitle: 'Quản trị hệ thống',
        description: 'Cài đặt, nâng cấp và bảo trì hệ thống, tích hợp các quy trình tự động hoá.',
        program: 'devops',
        steps: [clf, { code: 'SAA-C03' }, { code: 'SOA-C03' }, { code: 'DOP-C02' }],
      },
      {
        id: 'cloud-engineer',
        title: 'Cloud Engineer',
        subtitle: 'Kỹ sư cloud',
        description:
          'Triển khai và vận hành hạ tầng cloud của tổ chức, cùng các lớp bảo mật để giữ an toàn dữ liệu.',
        program: 'devops',
        steps: [
          clf,
          { code: 'SAA-C03' },
          { code: 'SOA-C03' },
          { code: 'SCS-C03' },
          { code: 'DOP-C02' },
          { code: 'ANS-C01' },
        ],
      },
    ],
  },
  {
    id: 'devops',
    label: 'DevOps',
    roles: [
      {
        id: 'devops',
        title: 'Cloud DevOps Engineer',
        subtitle: 'Kỹ sư DevOps',
        description:
          'Thiết kế, triển khai và vận hành môi trường cloud quy mô lớn, xây pipeline CI/CD tự động hoá toàn diện.',
        program: 'devops',
        steps: [
          clf,
          { code: 'SAA-C03' },
          { code: 'DVA-C03' },
          { code: 'SOA-C03' },
          { code: 'MLA-C02' },
          { code: 'DOP-C02' },
        ],
      },
      {
        id: 'devsecops',
        title: 'DevSecOps Engineer',
        subtitle: 'Kỹ sư DevSecOps',
        description:
          'Đưa bảo mật vào từng bước của CI/CD để tổ chức áp dụng cloud nhanh mà vẫn ổn định.',
        program: 'devops',
        steps: [
          clf,
          { code: 'SAA-C03' },
          { code: 'SOA-C03' },
          { code: 'MLA-C02' },
          { code: 'DOP-C02' },
          { code: 'SCS-C03' },
        ],
      },
      {
        id: 'test-engineer',
        title: 'Test Engineer',
        subtitle: 'Kỹ sư kiểm thử',
        description:
          'Đưa kiểm thử và chuẩn chất lượng vào cả vòng đời sản phẩm, từ thiết kế đến phát hành.',
        program: 'devops',
        steps: [clf, { code: 'SAA-C03' }, { code: 'DVA-C03' }, { code: 'DOP-C02' }],
      },
    ],
  },
  {
    id: 'du-lieu',
    label: 'Data',
    roles: [
      {
        id: 'data-engineer',
        title: 'Cloud Data Engineer',
        subtitle: 'Kỹ sư dữ liệu',
        description:
          'Tự động hoá việc thu thập và xử lý dữ liệu, giám sát hiệu năng của pipeline dữ liệu.',
        program: 'data',
        steps: [
          clf,
          aifOptional,
          { code: 'SAA-C03' },
          { code: 'DEA-C01' },
          { code: 'MLA-C02', optional: true, note: 'Tuỳ chọn khi làm cùng đội ML' },
        ],
      },
    ],
  },
  {
    id: 'bao-mat',
    label: 'Security',
    roles: [
      {
        id: 'security-engineer',
        title: 'Cloud Security Engineer',
        subtitle: 'Kỹ sư bảo mật cloud',
        description:
          'Thiết kế kiến trúc và lớp bảo mật mạng, triển khai và theo dõi các biện pháp bảo vệ thông tin.',
        steps: [
          clf,
          aifOptional,
          { code: 'SAA-C03' },
          { code: 'SOA-C03' },
          { code: 'SCS-C03' },
          { code: 'DOP-C02' },
          { code: 'ANS-C01' },
        ],
      },
      {
        id: 'security-architect',
        title: 'Cloud Security Architect',
        subtitle: 'Kiến trúc sư bảo mật',
        description:
          'Thiết kế giải pháp cloud có quản trị rủi ro, xác định và giảm thiểu rủi ro kinh doanh và kỹ thuật.',
        steps: [clf, aifOptional, { code: 'SAA-C03' }, { code: 'SCS-C03' }, { code: 'SAP-C03' }],
      },
    ],
  },
  {
    id: 'mang',
    label: 'Networking',
    roles: [
      {
        id: 'network-engineer',
        title: 'Network Engineer',
        subtitle: 'Kỹ sư mạng',
        description: 'Thiết kế và triển khai mạng LAN, WAN, intranet và kết nối hybrid lên cloud.',
        steps: [clf, { code: 'SAA-C03' }, { code: 'ANS-C01' }, { code: 'SCS-C03' }],
      },
    ],
  },
  {
    id: 'ai-ml',
    label: 'AI/ML',
    roles: [
      {
        id: 'ml-engineer',
        title: 'Machine Learning Engineer',
        subtitle: 'Kỹ sư ML',
        description:
          'Xây dựng và triển khai mô hình ML, pipeline huấn luyện và hệ thống dự đoán ở quy mô lớn.',
        program: 'genai',
        steps: [
          clf,
          { code: 'AIF-C01' },
          { code: 'SAA-C03' },
          { code: 'MLA-C02' },
          { code: 'DEA-C01' },
          { code: 'AIP-C01', note: REPLACES_MLS },
        ],
      },
      {
        id: 'mlops',
        title: 'MLOps Engineer',
        subtitle: 'Kỹ sư MLOps',
        description:
          'Xây và duy trì nền tảng, hạ tầng cho AI/ML, vận hành mô hình và hệ thống triển khai.',
        program: 'genai',
        steps: [
          clf,
          { code: 'AIF-C01' },
          { code: 'SAA-C03' },
          { code: 'MLA-C02' },
          { code: 'DEA-C01' },
          { code: 'DOP-C02' },
        ],
      },
      {
        id: 'data-scientist',
        title: 'Data Scientist',
        subtitle: 'Nhà khoa học dữ liệu',
        description:
          'Phát triển mô hình AI/ML cho bài toán kinh doanh, huấn luyện, tinh chỉnh và đánh giá mô hình.',
        program: 'genai',
        steps: [
          clf,
          { code: 'AIF-C01' },
          { code: 'SAA-C03' },
          { code: 'MLA-C02' },
          { code: 'AIP-C01', note: REPLACES_MLS },
        ],
      },
      {
        id: 'prompt-engineer',
        title: 'Prompt / GenAI Engineer',
        subtitle: 'Kỹ sư prompt, ứng dụng GenAI',
        description:
          'Thiết kế, kiểm thử và tinh chỉnh prompt, xây ứng dụng dựa trên mô hình ngôn ngữ lớn.',
        program: 'genai',
        steps: [
          clf,
          { code: 'AIF-C01' },
          { code: 'MLA-C02' },
          { code: 'AIP-C01', note: REPLACES_MLS },
        ],
      },
    ],
  },
]

export const roles = roleGroups.flatMap((group) =>
  group.roles.map((role) => ({ ...role, group: group.id }))
)

const BLOG = 'https://aws.amazon.com/blogs/training-and-certification'

// Exam versions, launches and retirements, oldest first. precision 'month' prints mm/yyyy.
export const examChanges = [
  {
    date: '2025-09-30',
    code: 'SOA-C03',
    title: 'SysOps Administrator đổi tên thành CloudOps Engineer',
    detail: 'SOA-C03 thay SOA-C02, container được đưa vào phạm vi thi.',
    source: `${BLOG}/exam-update-and-new-name-for-operations-certification/`,
  },
  {
    date: '2025-11-01',
    precision: 'month',
    code: 'AIP-C01',
    title: 'Ra mắt Generative AI Developer – Professional',
    detail: 'Chứng chỉ Professional đầu tiên về generative AI của AWS.',
    source: `${BLOG}/november-2025-new-offerings/`,
  },
  {
    date: '2025-12-02',
    code: 'SCS-C03',
    title: 'Security Specialty lên bản C03',
    detail: 'SCS-C02 thi đến hết 01/12/2025. Bản mới thêm bảo mật cho AI/ML.',
    source: `${GUIDES}/security-specialty-03/security-specialty-03.html`,
  },
  {
    date: '2026-03-31',
    code: 'MLS-C01',
    title: 'Machine Learning – Specialty nghỉ hưu',
    detail: 'Ngày thi cuối. Người đã đạt vẫn giữ chứng chỉ đủ 3 năm.',
    source: `${AWS_CERT}/certified-machine-learning-specialty/`,
  },
  {
    date: '2026-09-29',
    code: 'AIB-C01',
    title: 'Ra mắt AI Business Strategist (beta)',
    detail: 'Chứng chỉ mới cho người dẫn dắt việc áp dụng AI, không cần code. Lệ phí beta $50.',
    source: `${BLOG}/introducing-aws-certified-ai-business-strategist-built-for-the-people-who-scale-ai/`,
  },
  {
    date: '2026-09-29',
    code: 'MLA-C02',
    title: 'ML Engineer – Associate bản C02 mở beta',
    detail: 'MLA-C01 tiếng Anh thi đến hết 28/09/2026. Bản C02 thêm GenAI và agentic AI.',
    source: `${BLOG}/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/`,
  },
  {
    date: '2026-11-17',
    code: 'SAP-C03',
    title: 'Solutions Architect – Professional lên bản C03',
    detail: 'SAP-C02 thi đến hết 16/11/2026.',
    source: `${BLOG}/september-2026-new-offerings/`,
  },
  {
    date: '2026-12-01',
    code: 'DVA-C03',
    title: 'Developer – Associate lên bản C03',
    detail: 'DVA-C02 thi đến hết 30/11/2026. Thêm phần bảo mật cho ứng dụng AI.',
    source: `${GUIDES}/developer-associate-03/developer-associate-03.html`,
  },
  {
    date: '2026-12-31',
    code: 'ANS-C01',
    title: 'Advanced Networking – Specialty nghỉ hưu',
    detail: 'Ngày thi cuối. Chưa có chứng chỉ mạng thay thế.',
    source: `${AWS_CERT}/certified-advanced-networking-specialty/`,
  },
  {
    date: '2027-01-14',
    code: 'MLA-C02',
    title: 'MLA-C02 ra bản chính thức',
    detail: 'Mở cho mọi ngôn ngữ, MLA-C01 tiếng Nhật, Hàn, Trung ngừng thi.',
    source: `${BLOG}/updates-to-aws-certified-machine-learning-engineer-associate-mla-c02/`,
  },
]

export const faq = [
  {
    q: 'Nên thi chứng chỉ AWS nào đầu tiên?',
    a: 'Chưa làm IT: bắt đầu với CLF-C02, hoặc AIF-C01 nếu bạn làm việc nhiều với AI. Đã có nền IT: thi thẳng chứng chỉ Associate đúng vai trò (SAA-C03 cho kiến trúc, DVA-C03 cho phát triển, SOA-C03 cho vận hành, DEA-C01 cho dữ liệu). AWS không bắt buộc phải có chứng chỉ thấp hơn trước khi thi.',
  },
  {
    q: 'Chứng chỉ AWS có hiệu lực bao lâu?',
    a: 'Ba năm kể từ ngày đạt. Để gia hạn, bạn thi lại bản mới nhất của kỳ thi đó, hoặc thi đạt chứng chỉ cao hơn cùng hướng (ví dụ đạt SAP thì SAA cũng được gia hạn).',
    source: `${AWS_CERT}/policies/recertification/`,
  },
  {
    q: 'Thi ở đâu? Có thi online tại nhà được không?',
    a: 'Có hai cách, đều qua Pearson VUE: thi tại trung tâm khảo thí, hoặc thi online có giám thị qua webcam. Thi online cần phòng riêng, bàn trống và kết nối ổn định.',
  },
  {
    q: 'Có thi bằng tiếng Việt không?',
    a: 'Không. Nếu thi bằng tiếng Anh, hãy xin "ESL +30" trong AWS Certification Account trước khi đăng ký: bạn được thêm 30 phút, chỉ cần xin một lần và áp dụng cho mọi lần thi sau.',
    source: `${AWS_CERT}/policies/before-testing/`,
  },
  {
    q: 'Làm sao để giảm lệ phí thi?',
    a: 'Sau khi đạt một chứng chỉ, bạn nhận voucher giảm 50% trong mục Benefits của AWS Certification Account, dùng cho kỳ thi tiếp theo hoặc để gia hạn. Bài thi beta cũng chỉ bằng một nửa lệ phí. Học viên các khóa VNTechies được hỗ trợ voucher giảm 50% lệ phí thi (theo chính sách từng khóa, xác nhận khi đăng ký).',
    source: `${AWS_CERT}/benefits/`,
  },
  {
    q: 'Mã kỳ thi đổi (như SAP-C02 sang SAP-C03) thì tài liệu cũ còn dùng được không?',
    a: 'Phần lớn kiến thức nền vẫn giữ nguyên, nhưng hãy ôn theo exam guide của bản mới vì đề thi theo đó. SAP-C03 thêm GenAI, agentic AI và resilience; DVA-C03 thêm công cụ AI hỗ trợ lập trình và bảo mật cho ứng dụng AI. Chứng chỉ đã đạt ở bản cũ vẫn có hiệu lực đủ 3 năm.',
  },
  {
    q: 'Bài thi beta khác gì bản chính thức?',
    a: 'Lệ phí bằng một nửa, thời gian và số câu thường nhiều hơn, và kết quả trả muộn hơn vì AWS cần đủ dữ liệu để chấm. Nếu không đạt, bạn phải chờ bản chính thức ra mới thi lại được.',
  },
]
