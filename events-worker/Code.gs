// @OnlyCurrentDoc
// Bound to the dedicated Sheet. Set Script Property RECEIVER_SECRET before deployment.
const HEADERS = ['Request ID', 'Event ID', 'Event', 'Received at (Asia/Ho_Chi_Minh)', 'Name', 'Email', 'Phone (text)', 'Source', 'UTM / source', 'Conversation link', 'Responsible staff', 'Follow-up status', 'Meet link sent', 'Meet link sent at', 'Notes'];
function doPost(e) {
  const out = (value) => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (_) { return out({ok: false}); }
  const secret = PropertiesService.getScriptProperties().getProperty('RECEIVER_SECRET');
  if (!secret || data.secret !== secret) return out({ok: false});
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return out({ok: false});
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads');
    if (!sheet || JSON.stringify(sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0]) !== JSON.stringify(HEADERS)) return out({ok: false});
    const rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues() : [];
    if (rows.some(r => r[0] === data.requestId || (r[1] === data.eventId && String(r[5]).trim().toLowerCase() === data.email))) return out({ok: true});
    // Prefix potentially executable spreadsheet values; use plain text for all input cells.
    const safe = value => { const s = String(value || ''); return /^[\s\u0000-\u001f]*[=+\-@]/.test(s) ? "'" + s : s; };
    const row = [data.requestId, data.eventId, data.event, Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss'), data.name, data.email, data.phone, 'web', data.utm, '', '', 'Mới', '', '', ''].map(safe);
    const target = sheet.getRange(sheet.getLastRow() + 1, 1, 1, HEADERS.length);
    target.setNumberFormat('@');
    target.setValues([row]);
    SpreadsheetApp.flush();
    return out({ok: true});
  } catch (_) { return out({ok: false}); } finally { lock.releaseLock(); }
}
