// ============================================================
// MP Plastic Factory Checklist — Google Apps Script Backend
// วางไฟล์นี้ใน Google Apps Script แล้ว Deploy เป็น Web App
// ============================================================

const SHEET_NAME_LOG = "ChecklistLog";
const SHEET_NAME_STATE = "TodayState";

// Passwords แยก role — เปลี่ยนได้ตามต้องการ
const USERS = {
  "raan":  { password: "raan1234",  role: "raan",  name: "น้ารัญ + Pekey" },
  "oy":    { password: "oy1234",    role: "oy",    name: "อ้อย" },
  "joy":   { password: "joy1234",   role: "joy",   name: "จอย" },
  "cut":   { password: "cut1234",   role: "cut",   name: "หัวหน้าทีมตัด" },
  "admin": { password: "admin9999", role: "admin", name: "Admin" },
};

function doGet(e) {
  return HtmlService.createHtmlOutput("MP Checklist API is running.");
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const action = body.action;

  try {
    if (action === "login")        return respond(handleLogin(body));
    if (action === "getState")     return respond(handleGetState(body));
    if (action === "tick")         return respond(handleTick(body));
    if (action === "resetDay")     return respond(handleResetDay(body));
    if (action === "getHistory")   return respond(handleGetHistory(body));
    return respond({ ok: false, error: "Unknown action" });
  } catch (err) {
    return respond({ ok: false, error: err.message });
  }
}

function respond(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── LOGIN ──────────────────────────────────────────────────
function handleLogin(body) {
  const { username, password } = body;
  const user = USERS[username];
  if (!user || user.password !== password) return { ok: false, error: "รหัสผ่านไม่ถูกต้อง" };
  return { ok: true, role: user.role, name: user.name };
}

// ── GET TODAY STATE ────────────────────────────────────────
function handleGetState(body) {
  const { role } = body;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateSheet(ss, SHEET_NAME_STATE, ["Date","Role","Tab","PersonIndex","ItemIndex","Checked","UpdatedAt"]);
  const today = todayStr();
  const rows = sheet.getDataRange().getValues();
  const state = {};

  for (let i = 1; i < rows.length; i++) {
    const [date, rowRole, tab, pi, ii, checked] = rows[i];
    if (date !== today) continue;
    // admin sees all; others see only own role
    if (role !== "admin" && rowRole !== role) continue;
    const k = `${tab}_${pi}_${ii}`;
    state[k] = checked === true || checked === "TRUE" || checked === "true";
  }

  return { ok: true, state };
}

// ── TICK (toggle) ──────────────────────────────────────────
function handleTick(body) {
  const { role, name, tab, pi, ii, checked, itemText } = body;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const today = todayStr();
  const now = new Date().toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });

  // Update TodayState
  const stateSheet = getOrCreateSheet(ss, SHEET_NAME_STATE, ["Date","Role","Tab","PersonIndex","ItemIndex","Checked","UpdatedAt"]);
  const stateData = stateSheet.getDataRange().getValues();
  let found = false;
  for (let i = 1; i < stateData.length; i++) {
    if (stateData[i][0] === today && stateData[i][1] === role && stateData[i][2] === tab && stateData[i][3] === pi && stateData[i][4] === ii) {
      stateSheet.getRange(i + 1, 6).setValue(checked);
      stateSheet.getRange(i + 1, 7).setValue(now);
      found = true;
      break;
    }
  }
  if (!found) {
    stateSheet.appendRow([today, role, tab, pi, ii, checked, now]);
  }

  // Append to Log
  const logSheet = getOrCreateSheet(ss, SHEET_NAME_LOG, ["Date","Time","Role","Name","Tab","PersonIndex","ItemIndex","ItemText","Checked"]);
  logSheet.appendRow([today, now, role, name, tab, pi, ii, itemText, checked]);

  return { ok: true };
}

// ── RESET DAY ──────────────────────────────────────────────
function handleResetDay(body) {
  const { role } = body;
  if (role !== "admin") return { ok: false, error: "เฉพาะ Admin เท่านั้น" };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateSheet(ss, SHEET_NAME_STATE, []);
  const today = todayStr();
  const data = sheet.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][0] === today) sheet.deleteRow(i + 1);
  }
  return { ok: true };
}

// ── GET HISTORY ────────────────────────────────────────────
function handleGetHistory(body) {
  const { role, days } = body;
  if (role !== "admin") return { ok: false, error: "เฉพาะ Admin เท่านั้น" };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateSheet(ss, SHEET_NAME_LOG, []);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1).slice(-(days || 100) * 50);
  return { ok: true, headers, rows };
}

// ── HELPERS ────────────────────────────────────────────────
function todayStr() {
  return Utilities.formatDate(new Date(), "Asia/Bangkok", "yyyy-MM-dd");
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers.length) sheet.appendRow(headers);
  }
  return sheet;
}
