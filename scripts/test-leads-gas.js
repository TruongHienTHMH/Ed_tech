/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Chạy mã Apps Script Leads trong Node với SpreadsheetApp / MailApp giả lập.
 * Không gọi mạng, không ghi vào Google Sheets thật.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const leadsDir = path.join(__dirname, "..", "apps-script", "leads");

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log(`  ✅ PASS: ${msg}`);
  } else {
    failed++;
    console.error(`  ❌ FAIL: ${msg}`);
  }
}

function createSheet(initialRows = []) {
  const rows = initialRows.map((r) => [...r]);
  const lastColumn = () => rows.reduce((max, r) => Math.max(max, r.length), 0);
  return {
    rows,
    getLastRow: () => rows.length,
    getLastColumn: lastColumn,
    getMaxColumns: () => 100,
    insertColumnsAfter() {},
    appendRow: (row) => rows.push([...row]),
    getDataRange() {
      return this.getRange(1, 1, rows.length, lastColumn());
    },
    getRange: (row, col, numRows = 1, numCols = 1) => ({
      getValues: () =>
        Array.from({ length: numRows }, (_, i) =>
          Array.from({ length: numCols }, (_, j) => rows[row - 1 + i]?.[col - 1 + j] ?? "")
        ),
      setValues(values) {
        values.forEach((line, i) => {
          rows[row - 1 + i] = rows[row - 1 + i] || [];
          line.forEach((v, j) => (rows[row - 1 + i][col - 1 + j] = v));
        });
      },
      setValue(v) {
        rows[row - 1][col - 1] = v;
      },
    }),
  };
}

function createRuntime({ sheet = null, properties = { SHARED_SECRET: "test-secret" } } = {}) {
  const state = { sheet, mails: [], lockHeld: false, lockHeldWhileMailing: false };
  const context = {
    console: { log() {}, warn() {}, error() {} },
    Logger: { log() {} },
    PropertiesService: {
      getScriptProperties: () => ({ getProperty: (k) => properties[k] || null }),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => (state.lockHeld = true),
        releaseLock: () => (state.lockHeld = false),
      }),
    },
    SpreadsheetApp: {
      flush() {},
      getUi() {
        throw new Error("getUi() không dùng được trong Web App");
      },
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => (name === "leads" ? state.sheet : null),
        insertSheet: () => (state.sheet = createSheet()),
      }),
    },
    MailApp: {
      sendEmail: (mail) => {
        if (state.lockHeld) state.lockHeldWhileMailing = true;
        state.mails.push(mail);
      },
    },
    UrlFetchApp: { fetch() {} },
    Utilities: { getUuid: () => "generated-uuid", formatDate: () => "30/11/2026 10:00:00" },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (text) => ({ text, setMimeType() { return this; } }),
    },
  };
  vm.createContext(context);
  fs.readdirSync(leadsDir)
    .filter((f) => f.endsWith(".gs"))
    .sort()
    .forEach((f) => vm.runInContext(fs.readFileSync(path.join(leadsDir, f), "utf8"), context, { filename: f }));

  const post = (payload) =>
    JSON.parse(context.doPost({ postData: { contents: JSON.stringify(payload) } }).text);

  const record = (index) => {
    const [headers, ...data] = state.sheet.rows;
    return Object.fromEntries(headers.map((h, i) => [h, data[index][i]]));
  };

  return { state, post, record };
}

const lead = {
  secret: "test-secret",
  action: "submit_lead",
  submission_id: "sub-001",
  name: "Nguyễn Văn An",
  phone: "'+84912345678",
  email: "an@example.com",
  course_id: "sql-for-data-analytics",
  course_name: "SQL for Data Analytics",
  preferred_date: "Thứ 4",
  preferred_time_slot: "19h - 19h30",
  target_or_goal: "Lịch hẹn: Thứ 4 (19h - 19h30) | Chuyển ngành",
  message: "Khóa quan tâm: SQL for Data Analytics",
  first_utm_source: "facebook",
  last_utm_campaign: "q4",
  gclid: "g-123",
};

console.log("🧪 KIỂM THỬ APPS SCRIPT LEADS (giả lập)\n");

console.log("--- Ghi lead mới vào bảng chưa tồn tại ---");
{
  const rt = createRuntime();
  const res = rt.post(lead);
  assert(res.ok === true && res.status === "stored", "Trả về stored, không cần getUi()");
  assert(rt.state.sheet.rows.length === 2, "Chỉ có header và 1 lead (không có dòng mẫu)");
  const row = rt.record(0);
  assert(row.target_or_goal.includes("Thứ 4") && row.target_or_goal.includes("Chuyển ngành"), "target_or_goal giữ lịch hẹn và mục tiêu");
  assert(row.preferred_date === "Thứ 4" && row.preferred_time_slot === "19h - 19h30", "Có cột ngày và khung giờ hẹn");
  assert(row.first_utm_source === "facebook" && row.last_utm_campaign === "q4" && row.gclid === "g-123", "Lưu đủ UTM và gclid");
  assert(row.phone === "'+84912345678", "Số +84 chỉ có một dấu nháy");
  assert(rt.state.mails.length >= 2 && !rt.state.lockHeldWhileMailing, "Gửi email sau khi đã nhả khoá");
  assert(rt.state.mails[0].htmlBody.includes("19h - 19h30"), "Email tuyển sinh có lịch hẹn");

  const mailCount = rt.state.mails.length;
  const again = rt.post(lead);
  assert(again.ok === true && again.status === "duplicate", "Gửi lại cùng submission_id trả về duplicate");
  assert(rt.state.sheet.rows.length === 2 && rt.state.mails.length === mailCount, "Không thêm dòng, không gửi lại email");
  assert(rt.state.lockHeld === false, "Khoá được nhả sau nhánh duplicate");
}

console.log("\n--- Bảng 13 cột đang có dữ liệu ---");
{
  const oldHeaders = ["submission_id", "timestamp", "name", "phone", "email", "coaching_course", "target_or_goal", "attendance_commitment", "status", "notes", "assigned_to", "source", "updated_at"];
  const oldRow = oldHeaders.map((h) => `old-${h}`);
  const rt = createRuntime({ sheet: createSheet([oldHeaders, oldRow]) });
  rt.post(lead);
  const [headers, first] = rt.state.sheet.rows;
  assert(oldHeaders.every((h, i) => headers[i] === h), "13 cột cũ giữ nguyên vị trí");
  assert(oldRow.every((v, i) => first[i] === v), "Dữ liệu cũ không đổi");
  assert(rt.record(1).first_utm_source === "facebook", "Lead mới ghi đúng vào cột bổ sung");
}

console.log("\n--- Xác thực và escape HTML ---");
{
  const noSecret = createRuntime({ properties: {} });
  const res = noSecret.post({ ...lead, secret: "" });
  assert(res.ok === false && res.error.code === "UNAUTHORIZED", "Chưa đặt SHARED_SECRET thì từ chối");
  assert(noSecret.state.sheet === null, "Không đụng tới Sheet khi bị từ chối");

  const rt = createRuntime();
  assert(rt.post({ ...lead, secret: "sai" }).ok === false, "Sai secret bị từ chối");
  assert(rt.post({ ...lead, action: "get_leads", secret: "" }).ok === false, "get_leads không secret bị từ chối");

  const evil = '<a href="https://evil.example">bấm</a>';
  rt.post({ ...lead, submission_id: "sub-xss", name: evil, target_or_goal: evil, message: evil, course_name: evil });
  assert(rt.state.mails.length >= 2, "Vẫn gửi đủ email");
  assert(rt.state.mails.every((m) => !m.htmlBody.includes(evil)), "Email không chứa HTML do người dùng nhập");
  assert(rt.state.mails[0].htmlBody.includes("&lt;a href="), "Nội dung được escape");
}

console.log("\n==============================================================================");
console.log(`🎯 KẾT QUẢ KIỂM THỬ: ${passed} PASSED / ${failed} FAILED`);
console.log("==============================================================================");
if (failed > 0) process.exit(1);
