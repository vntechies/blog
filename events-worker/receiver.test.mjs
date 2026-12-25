import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync } from 'node:fs'

test('receiver deduplicates writes, formats text and rejects failures', () => {
  const headers = ['Request ID', 'Event ID', 'Event', 'Received at (Asia/Ho_Chi_Minh)', 'Name', 'Email', 'Phone (text)', 'Source', 'UTM / source', 'Conversation link', 'Responsible staff', 'Follow-up status', 'Meet link sent', 'Meet link sent at', 'Notes']
  const rows = [headers]
  let flushes = 0, released = 0
  const sheet = { getLastRow: () => rows.length, getRange: (row, col, height, width) => ({ getValues: () => rows.slice(row - 1, row - 1 + height).map(r => r.slice(col - 1, col - 1 + width)), setNumberFormat: () => {}, setValues: values => { rows[row - 1] = values[0] } }) }
  const context = { JSON, Date, String, PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'secret' }) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => released++ }) }, SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush: () => flushes++ }, Utilities: { formatDate: () => '2026-12-25 12:00:00' }, ContentService: { MimeType: { JSON: 'json' }, createTextOutput: text => ({ setMimeType: () => text }) } }
  vm.createContext(context)
  vm.runInContext(readFileSync(new URL('./Code.gs', import.meta.url), 'utf8'), context)
  const data = { secret: 'secret', requestId: 'id', eventId: 'event', event: 'event', name: '=formula', email: 'an@example.com', phone: '0901234567' }
  const submit = value => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(value) } }))
  assert.equal(submit({ ...data, secret: 'wrong' }).ok, false)
  assert.equal(submit(data).ok, true)
  assert.equal(rows[1][4], "'=formula")
  assert.equal(rows[1][6], '0901234567')
  assert.equal(submit({ ...data, requestId: 'other' }).ok, true)
  assert.equal(rows.length, 2)
  assert.equal(flushes, 1)
  assert.equal(released, 2)
  rows[0][0] = 'broken'
  assert.equal(submit(data).ok, false)
})
