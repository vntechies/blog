// Where a free course leads next: a guide on the same topic and, where allowed, the closest
// mentored course. Shown at the end of every lesson. Keys are course folders in data/courses.
const devopsGuide = {
  href: '/blog/devops/tro-thanh-devops-engineer',
  title: 'Làm thế nào để trở thành kỹ sư DevOps?',
  summary: 'Lộ trình đầy đủ năm 2026, từ Linux đến MLOps.',
}

const devops = {
  courseSlug: 'devops/gioi-thieu',
  courseName: 'Khóa học DevOps Engineer',
  guide: devopsGuide,
}

const awsGuide = {
  href: '/blog/aws/hoc-aws-bat-dau-tu-dau',
  title: 'Học AWS bắt đầu từ đâu?',
  summary: 'Bốn chặng cho người mới, chi phí thật và cách chọn nơi học.',
}

export const lessonNextSteps = {
  // Translated from 90DaysOfDevOps (CC BY-NC-SA, non-commercial), so no paid course here
  '90-ngay-devops': { guide: devopsGuide },
  '90-ngay-devops-v2': { guide: devopsGuide },
  'k8s-spring-boot': devops,
  python: devops,
  'aws/cdk': {
    courseSlug: 'aws/dva/gioi-thieu',
    courseName: 'Khóa học AWS Developer Associate',
    guide: awsGuide,
  },
  '100-lab-thieu-nhi': {
    courseSlug: 'aws/clf/gioi-thieu',
    courseName: 'Khóa học AWS Cloud Practitioner',
    guide: awsGuide,
  },
}
