// Enrolment facts shared by the course landing pages: one place to change the intake
// wording and the time-limited offer.

export const MONTHLY_INTAKE = 'Khai giảng hàng tháng'
// AWS DEA has a fixed start date; update it when the next class is announced.
export const DEA_START_DATE = '19/01/2027'
export const DEA_INTAKE = `Khai giảng ${DEA_START_DATE}`

// SAA and DevOps published tuition: [working professional, student].
export const campaignTuition = {
  standard: [8000000, 7500000],
  earlyBird: [7200000, 6700000],
  group: [6800000, 6300000],
}
