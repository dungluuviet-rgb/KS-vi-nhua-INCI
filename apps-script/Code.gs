/**
 * MÁY CHỦ NHẬN PHIẾU KHẢO SÁT VI NHỰA TRONG MỸ PHẨM
 * Google Apps Script gắn với một Google Sheet.
 *
 * Cách dùng (chi tiết trong HUONG-DAN.md):
 *  1. Mở Google Sheet > Tiện ích mở rộng > Apps Script, dán toàn bộ tệp này.
 *  2. Chọn hàm setup và bấm Chạy (lần đầu cấp quyền).
 *  3. Triển khai > Tùy chọn triển khai mới > Ứng dụng web:
 *     Thực thi với tư cách: Tôi; Người có quyền truy cập: Bất kỳ ai.
 *  4. Thêm thành viên vào trang tính "ThanhVien".
 */

const SHEET_DATA = 'DuLieu';
const SHEET_USERS = 'ThanhVien';
const FOLDER_NAME = 'Anh nhan - Khao sat vi nhua';
const MAX_IMAGES = 4;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 3 MB mỗi ảnh sau nén
const MAX_FAILS = 8;                      // số lần nhập sai mã tối đa ...
const FAIL_WINDOW_S = 15 * 60;            // ... trong 15 phút

// Thứ tự cột trong trang tính DuLieu: [khóa trong phiếu, tiêu đề cột]
const COLS = [
  ['_nhanLuc', 'Thời điểm nhận'],
  ['id', 'ID phiếu'],
  ['maMau', 'Mã mẫu'],
  ['ngayThu', 'Ngày thu mẫu'],
  ['_nguoi', 'Người thu'],
  ['_email', 'Email'],
  ['tinh', 'Tỉnh/thành'],
  ['loaiDiemBan', 'Loại điểm bán'],
  ['diemBan', 'Điểm bán, địa chỉ'],
  ['tenSP', 'Tên sản phẩm'],
  ['thuongHieu', 'Thương hiệu'],
  ['xuatXu', 'Xuất xứ'],
  ['nhom', 'Nhóm sản phẩm'],
  ['gia', 'Giá (VNĐ)'],
  ['dungTich', 'Dung tích, khối lượng'],
  ['soLo', 'Số lô, HSD'],
  ['ketLuan', 'Kết luận sàng lọc'],
  ['soA', 'Số tên tầng A'],
  ['tangA', 'Tên tầng A'],
  ['soB', 'Số tên tầng B'],
  ['tangB', 'Tên tầng B'],
  ['tuMoTa', 'Từ mô tả hạt'],
  ['soTP', 'Số thành phần'],
  ['inci', 'Danh sách INCI'],
  ['ghiChu', 'Ghi chú'],
  ['_anh', 'Ảnh nhãn (link Drive)'],
  ['taoLuc', 'Lập phiếu lúc (máy)'],
  ['', 'Phân lập hạt (Có/Không)'],
  ['', 'Polyme xác nhận FTIR/Raman'],
  ['', 'Mật độ (hạt/g)'],
  ['', 'Ghi chú phòng thí nghiệm']
];
const USER_HEADERS = ['Email', 'Họ tên', 'Mã truy cập', 'Trạng thái (Hoạt động/Khóa)', 'Vai trò (thanh vien/quan ly)'];

/** Chạy một lần để tạo trang tính, thư mục ảnh và thành viên mẫu. */
function setup() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_DATA) || ss.insertSheet(SHEET_DATA);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS.map(c => c[1]));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold').setBackground('#d9f2e6');
    sh.getRange(1, COLS.length - 3, 1, 4).setBackground('#ffd6e0');
  }
  let us = ss.getSheetByName(SHEET_USERS) || ss.insertSheet(SHEET_USERS);
  if (us.getLastRow() === 0) {
    us.appendRow(USER_HEADERS);
    us.setFrozenRows(1);
    us.getRange(1, 1, 1, USER_HEADERS.length).setFontWeight('bold').setBackground('#d9f2e6');
    const me = Session.getActiveUser().getEmail() || 'email-cua-ban@gmail.com';
    us.appendRow([me, 'Quản lý', newCode_(), 'Hoạt động', 'quan ly']);
    us.getRange('C:C').setNumberFormat('@');
  }
  folder_();
  const first = ss.getSheets()[0];
  if (first.getName() !== SHEET_DATA && first.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(first);
  Logger.log('Xong. Mã truy cập của quản lý nằm ở trang tính ThanhVien, ô C2.');
}

/** Tạo mã truy cập ngẫu nhiên cho các dòng thành viên còn trống mã. Chạy khi thêm người mới. */
function taoMaChoThanhVienMoi() {
  const us = SpreadsheetApp.getActive().getSheetByName(SHEET_USERS);
  const n = us.getLastRow() - 1;
  if (n < 1) return;
  const r = us.getRange(2, 1, n, 4).getValues();
  r.forEach((row, i) => {
    if (row[0] && !String(row[2]).trim()) us.getRange(i + 2, 3).setValue(newCode_());
    if (row[0] && !String(row[3]).trim()) us.getRange(i + 2, 4).setValue('Hoạt động');
  });
}

function newCode_() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

function folder_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(FOLDER_NAME);
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return out_({ ok: true, app: 'khao-sat-vi-nhua', note: 'Máy chủ đang chạy. Trang khảo sát gửi dữ liệu bằng POST.' });
}

function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const email = String(req.email || '').trim().toLowerCase();
    const cache = CacheService.getScriptCache();
    const key = 'fail_' + Utilities.base64EncodeWebSafe(email).slice(0, 200);
    const fails = Number(cache.get(key) || 0);
    if (fails >= MAX_FAILS) return out_({ ok: false, auth: true, error: 'Nhập sai quá nhiều lần. Thử lại sau 15 phút.' });
    const u = user_(email, String(req.code || '').trim());
    if (!u) {
      cache.put(key, String(fails + 1), FAIL_WINDOW_S);
      return out_({ ok: false, auth: true, error: 'Sai email hoặc mã truy cập, hoặc tài khoản đang bị khóa.' });
    }
    switch (req.action) {
      case 'login': return out_({ ok: true, name: u.name, role: u.role });
      case 'submit': return out_(submit_(req.record || {}, u));
      case 'list': return out_(list_(u));
      default: return out_({ ok: false, error: 'Yêu cầu không hợp lệ.' });
    }
  } catch (err) {
    return out_({ ok: false, error: 'Lỗi máy chủ: ' + err });
  }
}

function user_(email, code) {
  if (!email || !code) return null;
  const us = SpreadsheetApp.getActive().getSheetByName(SHEET_USERS);
  if (!us || us.getLastRow() < 2) return null;
  const rows = us.getRange(2, 1, us.getLastRow() - 1, 5).getValues();
  for (const r of rows) {
    if (String(r[0]).trim().toLowerCase() === email && String(r[2]).trim() === code) {
      if (String(r[3]).trim().toLowerCase() === 'khóa' || String(r[3]).trim().toLowerCase() === 'khoa') return null;
      return { email: email, name: String(r[1] || email), role: /quan ?ly|quản ?lý/i.test(String(r[4])) ? 'admin' : 'member' };
    }
  }
  return null;
}

// Chặn công thức trong ô (ký tự đầu = + - @) và giới hạn độ dài
function cell_(v) {
  let s = v == null ? '' : String(v);
  if (s.length > 5000) s = s.slice(0, 5000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function submit_(rec, u) {
  if (!rec.id || !rec.maMau || !rec.tenSP || !rec.inci) return { ok: false, error: 'Phiếu thiếu mã mẫu, tên sản phẩm hoặc danh sách INCI.' };
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_DATA);
    // Chống trùng khi gửi lại cùng một phiếu
    if (sh.getLastRow() > 1) {
      const hit = sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(String(rec.id)).matchEntireCell(true).findNext();
      if (hit) return { ok: true, row: hit.getRow(), duplicate: true };
    }
    // Lưu ảnh vào Drive
    const links = [];
    const imgs = Array.isArray(rec.anh) ? rec.anh.slice(0, MAX_IMAGES) : [];
    if (imgs.length) {
      const f = folder_();
      imgs.forEach((d, i) => {
        const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(d));
        if (!m) return;
        const bytes = Utilities.base64Decode(m[2]);
        if (bytes.length > MAX_IMAGE_BYTES) return;
        const ext = m[1] === 'image/png' ? 'png' : m[1] === 'image/webp' ? 'webp' : 'jpg';
        const name = String(rec.maMau).replace(/[^\w\-]+/g, '_').slice(0, 60) + '_' + (i + 1) + '.' + ext;
        links.push(f.createFile(Utilities.newBlob(bytes, m[1], name)).getUrl());
      });
    }
    const extra = { _nhanLuc: new Date(), _nguoi: u.name, _email: u.email, _anh: links.join('\n') };
    const row = COLS.map(c => c[0] ? (c[0] in extra ? extra[c[0]] : cell_(rec[c[0]])) : '');
    row[0] = extra._nhanLuc;
    sh.appendRow(row);
    return { ok: true, row: sh.getLastRow(), images: links.length };
  } finally {
    lock.releaseLock();
  }
}

function list_(u) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_DATA);
  const n = sh.getLastRow() - 1;
  if (n < 1) return { ok: true, rows: [], all: u.role === 'admin' };
  const take = Math.min(n, 3000);
  const vals = sh.getRange(sh.getLastRow() - take + 1, 1, take, COLS.length).getDisplayValues();
  const idx = k => COLS.findIndex(c => c[0] === k);
  const iE = idx('_email');
  const rows = vals.filter(r => u.role === 'admin' || String(r[iE]).toLowerCase() === u.email)
    .slice(-50).reverse()
    .map(r => ({ nhanLuc: r[0], maMau: r[idx('maMau')], tenSP: r[idx('tenSP')], ketLuan: r[idx('ketLuan')], nguoi: r[idx('_nguoi')], anh: r[idx('_anh')] }));
  return { ok: true, rows: rows, all: u.role === 'admin' };
}
