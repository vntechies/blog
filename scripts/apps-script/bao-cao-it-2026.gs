/**
 * VNTechies IT market report lead web app — bound to a Google Sheet.
 * Deployment steps: see bao-cao-it-2026.md in this folder.
 *
 * The site posts JSON as text/plain (no CORS preflight). The functions above the
 * "Google services" line take no Google service, so they run under `node --test`
 * (see bao-cao-it-2026.test.mjs).
 *
 * No recipient address lives in this file: set the NOTIFY_TO script property.
 */

var FORM_NAME = 'bao_cao_it_2026'
var SHEET_NAME = 'Bao cao IT 2026'
var DOWNLOAD_URL = 'https://vntechies.dev/bao-cao/thi-truong-it-2026/tai-ve?tu=email'
var MESSENGER_URL = 'https://m.me/vntechies?ref=tuvan-web-bao-cao-it26'
var ZALO_URL = 'https://zalo.me/0905068885'
var ZALO_DISPLAY = '0905 068 885'
var REPLY_TO = 'info@vntechies.dev'
var SENDER_NAME = 'VNTechies'
var SUBJECT = 'Báo cáo Thị trường IT Việt Nam 2026 – VNTechies'

var LEVELS = ['Sinh viên/Fresher', 'Junior 1–3 năm', 'Mid 3–6 năm', 'Senior', 'Lead/Manager']

// Pages of the PDF worth reading first, per chosen track.
var READING = {
  'Cloud/AWS': 'trang 10 và 11',
  DevOps: 'trang 11 và 20',
  Data: 'trang 9 và 15',
  AI: 'trang 12 và 13',
  'Chưa rõ': 'trang 2, 21 và 23',
}

var HEADERS = [
  'Thời điểm',
  'Email',
  'Cấp độ',
  'Hướng',
  'Họ tên',
  'Zalo',
  'Đồng ý',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'Referrer',
  'Trang vào đầu tiên',
]

var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
var SEEN_TTL_SECONDS = 600
var DAILY_CAP = 1000
var TIMEZONE = 'Asia/Ho_Chi_Minh'

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

function str_(value) {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

function clip_(value, max) {
  var text = str_(value)
  return text.length > max ? text.slice(0, max) : text
}

function validateLead_(data) {
  var input = data && typeof data === 'object' ? data : {}

  if (str_(input.website) !== '') return { ok: false, error: 'spam' }
  if (input.form_name !== FORM_NAME) return { ok: false, error: 'unknown_form' }

  var email = str_(input.email).toLowerCase()
  if (email === '') return { ok: false, error: 'missing_email' }
  if (email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, error: 'invalid_email' }

  var level = str_(input.level)
  if (LEVELS.indexOf(level) === -1) return { ok: false, error: 'invalid_level' }
  var track = str_(input.track)
  if (!Object.prototype.hasOwnProperty.call(READING, track)) {
    return { ok: false, error: 'invalid_track' }
  }

  return {
    ok: true,
    lead: {
      email: email,
      level: level,
      track: track,
      name: clip_(input.name, 100),
      zalo: clip_(input.zalo, 30),
      consent: input.consent === true,
      utm_source: clip_(input.utm_source, 100),
      utm_medium: clip_(input.utm_medium, 100),
      utm_campaign: clip_(input.utm_campaign, 100),
      utm_content: clip_(input.utm_content, 100),
      referrer: clip_(input.referrer, 500),
      landingPage: clip_(input.landing_page, 300),
    },
  }
}

// A cell starting with = + - @ would be run as a formula by Sheets. The leading
// apostrophe makes Sheets store it as text, and is not shown in the cell.
function toCell_(value) {
  var text = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(text)) return "'" + text
  return text
}

function formatTime_(now) {
  return Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd HH:mm')
}

function buildRow_(lead, now, formatter) {
  var format = formatter || formatTime_
  return [
    format(now),
    lead.email,
    lead.level,
    lead.track,
    lead.name,
    lead.zalo,
    lead.consent ? 'Có' : 'Không',
    lead.utm_source,
    lead.utm_medium,
    lead.utm_campaign,
    lead.utm_content,
    lead.referrer,
    lead.landingPage,
  ].map(toCell_)
}

// The email may only greet the person. Anything that looks like a link, an
// address or markup is dropped, so the form cannot be used to send a message.
function safeName_(name) {
  var text = str_(name)
  if (!text || text.length > 40 || /[.:\/@<>\r\n]/.test(text)) return 'bạn'
  return text
}

function escapeH_(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildReportEmail_(lead) {
  var greeting = safeName_(lead.name)
  var intro =
    'Cảm ơn bạn đã đăng ký nhận báo cáo "Thị trường IT Việt Nam 2026", báo cáo độc lập của VNTechies.'
  var reading =
    'Hướng bạn quan tâm: ' + lead.track + '. Bạn nên đọc trước ' + READING[lead.track] + '.'
  var consult = 'Muốn được gợi ý lộ trình riêng? VNTechies tư vấn 15 phút miễn phí qua Zalo.'
  var body = [
    'Chào ' + greeting + ',',
    '',
    intro,
    'Trang tải báo cáo:',
    DOWNLOAD_URL,
    '',
    reading,
    '',
    consult,
    'Nhắn TUVAN qua Messenger: ' + MESSENGER_URL,
    'Zalo ' + ZALO_DISPLAY + ': ' + ZALO_URL,
    '',
    'VNTechies',
  ].join('\n')
  var htmlBody = [
    '<p>Chào ' + escapeH_(greeting) + ',</p>',
    '<p>' + escapeH_(intro) + '</p>',
    '<p><a href="' + DOWNLOAD_URL + '">Mở trang tải báo cáo</a></p>',
    '<p>' + escapeH_(reading) + '</p>',
    '<p>' + escapeH_(consult) + '<br>',
    '<a href="' + MESSENGER_URL + '">Nhắn TUVAN qua Messenger</a> · ',
    '<a href="' + ZALO_URL + '">Zalo ' + ZALO_DISPLAY + '</a></p>',
    '<p>VNTechies</p>',
  ].join('')
  return { subject: SUBJECT, body: body, htmlBody: htmlBody }
}

function buildAlertEmail_(lead, sheetUrl) {
  var campaign = [lead.utm_source, lead.utm_medium, lead.utm_campaign, lead.utm_content]
    .map(function (value) {
      return value || '—'
    })
    .join(' / ')
  var lines = [
    'Đăng ký mới nhận báo cáo Thị trường IT Việt Nam 2026',
    '',
    'Email: ' + lead.email,
    'Cấp độ: ' + lead.level,
    'Hướng: ' + lead.track,
    'Họ tên: ' + (lead.name || '—'),
    'Zalo: ' + (lead.zalo || '—'),
    'Đồng ý nhận tin: ' + (lead.consent ? 'Có' : 'Không'),
    'utm_source / medium / campaign / content: ' + campaign,
    '',
    'Bảng đăng ký: ' + sheetUrl,
  ]
  return { subject: '[Báo cáo IT 2026] ' + lead.level + ' · ' + lead.track, body: lines.join('\n') }
}

// Once the row is saved the request has succeeded: a full mail quota must not
// make the site report a failure.
function trySend_(deps, mail) {
  try {
    deps.sendMail(mail)
  } catch (error) {
    deps.logError(error)
  }
}

function handleLead_(data, deps) {
  var result = validateLead_(data)
  if (!result.ok) {
    // Bots are not told that they were rejected.
    if (result.error === 'spam') return { ok: true }
    return { ok: false, error: result.error }
  }

  var lead = result.lead

  if (deps.isDuplicate(lead.email)) return { ok: true, duplicate: true }
  if (deps.dailyCountExceeded()) return { ok: false, error: 'rate_limited' }

  deps.appendRow(buildRow_(lead, deps.now(), deps.formatTime))
  deps.markSeen(lead.email)
  deps.recordSaved()

  var report = buildReportEmail_(lead)
  trySend_(deps, {
    to: lead.email,
    subject: report.subject,
    body: report.body,
    htmlBody: report.htmlBody,
    name: SENDER_NAME,
    replyTo: REPLY_TO,
  })

  var alert = buildAlertEmail_(lead, deps.sheetUrl)
  trySend_(deps, {
    to: deps.notifyTo,
    subject: alert.subject,
    body: alert.body,
    name: SENDER_NAME,
    replyTo: lead.email,
  })

  return { ok: true }
}

// ---------------------------------------------------------------------------
// Google services
// ---------------------------------------------------------------------------

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  )
}

function getSheet_(spreadsheet) {
  var sheet = spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    sheet.setFrozenRows(1)
  }
  return sheet
}

// Plain-text format before writing, so a Zalo number keeps its leading zero.
function appendTextRow_(sheet, row) {
  var range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length)
  range.setNumberFormat('@')
  range.setValues([row])
}

function todayKey_() {
  return 'count:' + Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd')
}

function dailyCountExceeded_() {
  var used = PropertiesService.getScriptProperties().getProperty(todayKey_())
  return Number(used || '0') >= DAILY_CAP
}

function bumpDailyCount_() {
  var props = PropertiesService.getScriptProperties()
  var key = todayKey_()
  props.setProperty(key, String(Number(props.getProperty(key) || '0') + 1))
}

function isDuplicate_(email) {
  return CacheService.getScriptCache().get('seen:' + email) !== null
}

function markSeen_(email) {
  CacheService.getScriptCache().put('seen:' + email, '1', SEEN_TTL_SECONDS)
}

function doPost(e) {
  try {
    var data
    try {
      data = JSON.parse(e && e.postData ? e.postData.contents : '')
    } catch (parseError) {
      return json_({ ok: false, error: 'bad_request' })
    }

    var lock = LockService.getScriptLock()
    lock.waitLock(10000)
    try {
      var spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
      var sheet = getSheet_(spreadsheet)
      return json_(
        handleLead_(data, {
          appendRow: function (row) {
            appendTextRow_(sheet, row)
          },
          sendMail: function (mail) {
            MailApp.sendEmail(mail)
          },
          logError: function (error) {
            console.error(error)
          },
          isDuplicate: isDuplicate_,
          markSeen: markSeen_,
          recordSaved: bumpDailyCount_,
          dailyCountExceeded: dailyCountExceeded_,
          notifyTo: PropertiesService.getScriptProperties().getProperty('NOTIFY_TO') || REPLY_TO,
          sheetUrl: spreadsheet.getUrl(),
          now: function () {
            return new Date()
          },
          formatTime: formatTime_,
        })
      )
    } finally {
      lock.releaseLock()
    }
  } catch (error) {
    console.error(error)
    return json_({ ok: false, error: 'server_error' })
  }
}

function doGet() {
  return json_({ ok: true, service: 'bao-cao-it-2026' })
}
