/**
 * ==============================================================================
 * MODULE 02: KHỞI TẠO BẢNG LEADS CRM (LEADS TABLE SETUP)
 * ==============================================================================
 * Bảng 'leads' (cột Figma 12-3320 + lịch hẹn + attribution) kèm Dropdown Selection.
 * ==============================================================================
 */

/**
 * Thứ tự 13 cột gốc được giữ nguyên; cột mới chỉ được thêm ở cuối.
 * Dữ liệu được ghi theo TÊN cột nên có thể kéo/thêm cột trong Sheet mà không lệch.
 */
var LEAD_HEADERS = [
  "submission_id", "timestamp", "name", "phone", "email",
  "coaching_course", "target_or_goal", "attendance_commitment",
  "status", "notes", "assigned_to", "source", "updated_at",
  "preferred_date", "preferred_time_slot",
  "first_utm_source", "first_utm_medium", "first_utm_campaign", "first_utm_content", "first_utm_term",
  "first_referrer", "first_landing_page", "first_seen_at",
  "last_utm_source", "last_utm_medium", "last_utm_campaign", "last_utm_content", "last_utm_term",
  "last_referrer", "last_landing_page", "last_seen_at",
  "gclid", "fbclid", "page_url", "cta_id"
];

function normalizeLeadHeader(header) {
  return String(header || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
}

/**
 * Lấy (hoặc tạo) bảng leads và bổ sung header còn thiếu.
 * An toàn khi gọi từ Web App: không dùng getUi(), không chèn dòng mẫu.
 */
function ensureLeadsSheet(ss) {
  var sheet = ss.getSheetByName("leads") || ss.getSheetByName("leads (private)") || ss.getSheetByName("Leads");
  if (!sheet) {
    sheet = ss.insertSheet("leads");
  }

  var headers = [];
  if (sheet.getLastRow() > 0) {
    headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(normalizeLeadHeader);
  }

  var missing = LEAD_HEADERS.filter(function(h) { return headers.indexOf(h) === -1; });
  if (missing.length > 0) {
    var start = headers.length + 1;
    var overflow = start + missing.length - 1 - sheet.getMaxColumns();
    if (overflow > 0) {
      sheet.insertColumnsAfter(sheet.getMaxColumns(), overflow);
    }
    sheet.getRange(1, start, 1, missing.length).setValues([missing]);
    headers = headers.concat(missing);
  }

  return { sheet: sheet, headers: headers };
}

function setupLeadsCrmTable() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var table = ensureLeadsSheet(ss);
  var sheet = table.sheet;
  var headers = table.headers;

  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setBackground("#7F1D1D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setFontSize(10)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");

  sheet.setRowHeight(1, 36);
  sheet.setFrozenRows(1);

  // Dropdown Selection 1: Khóa coaching bạn quan tâm (Figma 12-3320)
  var courseRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(COACHING_COURSES_LIST, true)
    .build();
  sheet.getRange("F2:F500").setDataValidation(courseRule);

  // Dropdown Selection 2: Cam kết xuất hiện đúng giờ (Figma 12-3320)
  var attendanceRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(ATTENDANCE_COMMITMENTS_LIST, true)
    .build();
  sheet.getRange("H2:H500").setDataValidation(attendanceRule);

  // Dropdown Selection 3: Trạng thái Lead CRM
  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(LEAD_STATUSES_LIST, true)
    .build();
  sheet.getRange("I2:I500").setDataValidation(statusRule);

  // Định dạng Plain Text cho cột Số điện thoại để không mất số 0
  sheet.getRange("D2:D500").setNumberFormat("@");

  // Xóa Sheet1 mặc định nếu có
  var sheet1 = ss.getSheetByName("Sheet1") || ss.getSheetByName("Trang tính1");
  if (sheet1 && ss.getSheets().length > 1) {
    try { ss.deleteSheet(sheet1); } catch (e) {}
  }

  SpreadsheetApp.getUi().alert(
    "🎉 Khởi Tạo Thành Công!",
    "Bảng leads đã sẵn sàng (đã bổ sung các cột còn thiếu, không xoá dữ liệu cũ).",
    SpreadsheetApp.getUi().ButtonSet.OK
  );

  return sheet;
}
