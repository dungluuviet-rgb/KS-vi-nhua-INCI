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
const SHEET_CAT = 'DanhMuc';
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
  ['', 'Ghi chú phòng thí nghiệm'],
  ['phienBanDM', 'Phiên bản danh mục']
];
const CAT_HEADERS = ['Tên INCI', 'Polyme / viết tắt', 'Chức năng, dạng tồn tại', 'Tầng (A/B/C)', 'Tên khác (cách nhau bằng dấu ;)', 'Nguồn, ghi chú', 'Dùng (Có/Không)'];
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
  try { folder_(); } catch (err) {
    Logger.log('CHƯA CÓ QUYỀN GOOGLE DRIVE nên chưa tạo được thư mục ảnh. Chạy hàm kiemTraQuyen và tích ô Google Drive khi Google hỏi quyền.');
  }
  try { taoDanhMuc(); } catch (err) { Logger.log('Chưa tạo được DanhMuc: ' + err); }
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

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'catalog') {
    try { return out_(catalog_()); } catch (err) { return out_({ ok: false, error: 'Lỗi đọc danh mục: ' + err }); }
  }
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
    // Thêm tiêu đề cho các cột mới (khi máy chủ được nâng cấp)
    const lastCol = sh.getLastColumn();
    if (lastCol < COLS.length) sh.getRange(1, lastCol + 1, 1, COLS.length - lastCol).setValues([COLS.slice(lastCol).map(c => c[1])]).setFontWeight('bold');
    // Chống trùng khi gửi lại cùng một phiếu
    if (sh.getLastRow() > 1) {
      const hit = sh.getRange(2, 2, sh.getLastRow() - 1, 1).createTextFinder(String(rec.id)).matchEntireCell(true).findNext();
      if (hit) return { ok: true, row: hit.getRow(), duplicate: true };
    }
    // Lưu ảnh vào Drive
    const links = [];
    const imgs = Array.isArray(rec.anh) ? rec.anh.slice(0, MAX_IMAGES) : [];
    let imgNote = '';
    if (imgs.length) {
      let f = null;
      try { f = folder_(); } catch (err) { imgNote = 'Chưa lưu được ' + imgs.length + ' ảnh: máy chủ thiếu quyền Google Drive'; }
      if (f) imgs.forEach((d, i) => {
        const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(d));
        if (!m) return;
        const bytes = Utilities.base64Decode(m[2]);
        if (bytes.length > MAX_IMAGE_BYTES) return;
        const ext = m[1] === 'image/png' ? 'png' : m[1] === 'image/webp' ? 'webp' : 'jpg';
        const name = String(rec.maMau).replace(/[^\w\-]+/g, '_').slice(0, 60) + '_' + (i + 1) + '.' + ext;
        links.push(f.createFile(Utilities.newBlob(bytes, m[1], name)).getUrl());
      });
    }
    const extra = { _nhanLuc: new Date(), _nguoi: u.name, _email: u.email, _anh: links.length ? links.join('\n') : imgNote };
    const row = COLS.map(c => c[0] ? (c[0] in extra ? extra[c[0]] : cell_(rec[c[0]])) : '');
    row[0] = extra._nhanLuc;
    sh.appendRow(row);
    return { ok: true, row: sh.getLastRow(), images: links.length, warning: imgNote || undefined };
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


// ===================== DANH MỤC INCI =====================

/** Kiểm tra và xin đủ quyền (Bảng tính + Google Drive). Chạy hàm này nếu gặp lỗi "permissions are not sufficient". */
function kiemTraQuyen() {
  SpreadsheetApp.getActive().getName();
  const f = folder_();
  Logger.log('Đủ quyền. Thư mục ảnh: ' + f.getName() + ' — ' + f.getUrl());
}

/** Chạy một lần để tạo trang tính DanhMuc với danh mục gốc. Không ghi đè nếu đã có dữ liệu. */
function taoDanhMuc() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET_CAT);
  if (sh && sh.getLastRow() > 1) { Logger.log('Trang tính DanhMuc đã có dữ liệu, không ghi đè.'); return; }
  if (!sh) sh = ss.insertSheet(SHEET_CAT);
  sh.clear();
  sh.getRange(1, 1, 1, CAT_HEADERS.length).setValues([CAT_HEADERS]).setFontWeight('bold').setBackground('#d9f2e6');
  sh.setFrozenRows(1);
  const rows = SEED_DANH_MUC.map(d => [d[0], d[1], d[2], d[3], d[4].join('; '), 'Danh mục gốc 12/2026', 'Có']);
  sh.getRange(2, 1, rows.length, CAT_HEADERS.length).setValues(rows);
  const n = sh.getMaxRows() - 1;
  sh.getRange(2, 4, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['A', 'B', 'C'], true).setAllowInvalid(false).build());
  sh.getRange(2, 7, n, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Có', 'Không'], true).build());
  sh.setColumnWidth(1, 280); sh.setColumnWidth(3, 320); sh.setColumnWidth(5, 260);
  CacheService.getScriptCache().remove('catalog');
  Logger.log('Đã tạo DanhMuc với ' + rows.length + ' tên.');
}

/** Xóa bộ nhớ đệm ngay khi sửa trang tính DanhMuc (trình kích hoạt đơn giản, không cần cài). */
function onEdit(e) {
  try { if (e && e.range && e.range.getSheet().getName() === SHEET_CAT) CacheService.getScriptCache().remove('catalog'); } catch (err) {}
}

function catalog_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('catalog');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_CAT);
  if (!sh || sh.getLastRow() < 2) return { ok: false, error: 'Chưa có trang tính DanhMuc. Chạy hàm taoDanhMuc.' };
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, CAT_HEADERS.length).getDisplayValues();
  const items = [];
  vals.forEach(r => {
    const name = String(r[0]).trim(), tier = String(r[3]).trim().toUpperCase();
    if (!name || !/^[ABC]$/.test(tier) || /^kh[oô]ng$/i.test(String(r[6]).trim())) return;
    items.push([name, String(r[1]).trim(), String(r[2]).trim(), tier, String(r[4]).split(';').map(x => x.trim()).filter(Boolean)]);
  });
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(items), Utilities.Charset.UTF_8);
  const hex = digest.map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join('').slice(0, 8);
  // Phiên bản = dấu vân tay nội dung: cùng nội dung thì cùng mã, sửa bất kỳ ô nào thì mã đổi
  const res = { ok: true, version: 'dm-' + hex, n: items.length, items: items };
  cache.put('catalog', JSON.stringify(res), 600);
  return res;
}

// Danh mục gốc (12/2026): [Tên INCI, polyme, chức năng, tầng, [tên khác]]
const SEED_DANH_MUC = [
  ["Polyethylene", "PE (LDPE/HDPE)", "Hạt mài mòn, tạo màng, kiểm soát độ nhớt, kết dính bột", "A", ["PE", "Polyethylene beads", "Polyethene"]],
  ["Polypropylene", "PP", "Tạo khối, tăng độ nhớt, hạt mài mòn", "A", ["PP"]],
  ["Polymethyl Methacrylate", "PMMA", "Vi cầu mang hoạt chất, tạo màng, hiệu ứng soft-focus", "A", ["PMMA"]],
  ["Methyl Methacrylate Crosspolymer", "PMMA khâu mạng", "Vi cầu làm mờ, tạo cảm giác mịn", "A", []],
  ["Nylon-12", "PA-12", "Bột vi cầu tạo khối, làm mờ, kiểm soát độ nhớt", "A", ["Nylon 12", "Polyamide-12", "Polylaurolactam"]],
  ["Nylon-6", "PA-6", "Bột tạo khối, kiểm soát độ nhớt", "A", ["Nylon 6", "Polycaprolactam"]],
  ["Nylon-6/12", "PA-6/12", "Bột tạo khối", "A", ["Nylon 6/12"]],
  ["Nylon-66", "PA-66", "Bột/sợi tạo kết cấu (mascara)", "A", ["Nylon 66", "Nylon-6/6"]],
  ["Polyamide-5", "PA", "Bột tạo khối", "A", []],
  ["Polyethylene Terephthalate", "PET", "Nhũ/glitter, tạo màng, keo dính", "A", ["PET", "Polyester terephthalate"]],
  ["Polybutylene Terephthalate", "PBT", "Tạo màng, kiểm soát độ nhớt", "A", ["PBT"]],
  ["Polyethylene Isoterephthalate", "PEI-T", "Tạo khối, glitter, cố định tóc", "A", []],
  ["Polystyrene", "PS", "Vi cầu, tạo màng", "A", ["PS"]],
  ["PTFE", "Polytetrafluoroethylene", "Bột tạo độ trơn, tạo khối, kết dính", "A", ["Polytetrafluoroethylene", "Teflon", "Tetrafluoroethylene"]],
  ["Polytetrafluoroethylene Acetoxypropyl Betaine", "PTFE biến tính", "Bột dưỡng da, tạo độ trơn", "A", []],
  ["Polyurethane Crosspolymer-1", "PU khâu mạng", "Bột đàn hồi, kết dính", "A", []],
  ["Polyurethane Crosspolymer-2", "PU khâu mạng", "Bột đàn hồi, tạo màng", "A", []],
  ["Styrene/Acrylates Copolymer", "Styren-acrylat", "Vi cầu màu, làm đục (có thể là nhũ tương tạo màng)", "A", ["Styrene Acrylates Copolymer"]],
  ["Styrene/VP Copolymer", "Styren-vinylpyrrolidon", "Chất làm đục dạng hạt latex (opacifier) trong sữa tắm, dầu gội", "A", ["Styrene VP Copolymer", "Styrene/Vinylpyrrolidone Copolymer"]],
  ["Polymethylsilsesquioxane", "Nhựa silicone dạng cầu", "Vi cầu làm mờ, cảm giác mịn", "A", []],
  ["Ethylene/Acrylic Acid Copolymer", "EAA", "Tạo màng, tạo gel (son, chống nắng)", "A", ["Ethylene Acrylic Acid Copolymer", "Ethylene/Acrylate Copolymer"]],
  ["Polylactic Acid", "PLA", "Hạt mài mòn “sinh học” (chỉ miễn trừ khi chứng minh phân hủy)", "A", ["PLA", "Polylactide"]],
  ["Acrylates Copolymer", "Copolyme acrylat", "Thường là nhũ tương tạo màng, làm đặc; đôi khi vi cầu", "B", []],
  ["Acrylates Crosspolymer", "Acrylat khâu mạng", "Vi cầu hấp phụ dầu hoặc chất làm đặc", "B", []],
  ["Acrylates/C10-30 Alkyl Acrylate Crosspolymer", "Carbomer biến tính", "Chất làm đặc, ổn định nhũ tương", "B", ["Acrylates C10-30 Alkyl Acrylate Crosspolymer"]],
  ["Carbomer", "Poly(acrylic acid) khâu mạng", "Bột trương nở thành gel", "B", []],
  ["Sodium Polyacrylate", "Polyacrylat natri", "Làm đặc, hấp thụ nước", "B", []],
  ["Polyacrylamide", "Polyacrylamid", "Làm đặc, tạo màng", "B", []],
  ["Ethylene/VA Copolymer", "EVA", "Tạo màng, tạo khối", "B", ["Ethylene/Vinyl Acetate Copolymer", "Polyethylene Vinyl Acetate"]],
  ["Ethylene/Methacrylate Copolymer", "Ethylene-methacrylat", "Tạo màng", "B", ["Ethylene/Methylacrylate Copolymer"]],
  ["Ethylene/Propylene/Styrene Copolymer", "Olefin-styren", "Kiểm soát độ nhớt (gel dầu)", "B", []],
  ["Butylene/Ethylene/Styrene Copolymer", "Olefin-styren", "Kiểm soát độ nhớt (gel dầu)", "B", []],
  ["Allyl Stearate/VA Copolymer", "Copolyme vinyl", "Tạo màng, cố định tóc", "B", []],
  ["Dimethicone Crosspolymer", "Elastomer silicone", "Gel/bột tạo cảm giác mịn", "B", []],
  ["Dimethicone/Vinyl Dimethicone Crosspolymer", "Elastomer silicone", "Gel/bột, hiệu ứng blurring", "B", []],
  ["Vinyl Dimethicone/Methicone Silsesquioxane Crosspolymer", "Bột elastomer silicone", "Bột làm mờ, cảm giác mịn", "B", []],
  ["Allyl Methacrylates Crosspolymer", "Methacrylat xốp", "Vi cầu hấp phụ dầu", "B", []],
  ["Lauryl Methacrylate/Glycol Dimethacrylate Crosspolymer", "Methacrylat xốp", "Vi cầu hấp phụ dầu, bao nang", "B", []],
  ["Trimethylsiloxysilicate", "Nhựa silicone MQ", "Tạo màng (trang điểm lâu trôi)", "B", []],
  ["Cellulose Acetate", "Cellulose biến tính", "Hạt/vi cầu (cần chứng minh phân hủy)", "B", ["Polycellulose Acetate"]],
  ["Polyethylene Glycol", "PEG", "Dung môi, giữ ẩm (tan)", "C", ["PEG"]],
  ["Polypropylene Glycol", "PPG", "Dung môi, giữ ẩm (tan)", "C", ["PPG"]],
  ["Polyvinyl Alcohol", "PVA", "Tạo màng tan", "C", ["PVA"]],
  ["PVP", "Polyvinylpyrrolidone", "Tạo màng tan", "C", ["Polyvinylpyrrolidone", "Povidone"]],
  ["VP/VA Copolymer", "Copolyme vinyl tan", "Cố định tóc, tạo màng tan", "C", []],
  ["Hydroxyethylcellulose", "HEC", "Làm đặc (tan)", "C", ["Hydroxyethyl Cellulose"]],
  ["Hydroxypropyl Cellulose", "HPC", "Làm đặc (tan)", "C", []],
  ["Hydroxypropyl Methylcellulose", "HPMC", "Làm đặc (tan)", "C", ["Hypromellose"]],
  ["Dimethicone", "PDMS lỏng", "Silicone lỏng, làm mềm", "C", ["Polydimethylsiloxane"]],
  ["Polybutene", "Polybuten", "Polyme lỏng tạo bóng", "C", []],
  ["Cellulose", "Polyme tự nhiên", "Hạt mài mòn thay thế", "C", []],
  ["Oxidized Polyethylene", "PE oxy hóa", "Hạt/sáp PE, tạo màng, kết dính", "A", []],
  ["Ethylene/Propylene Copolymer", "PE-PP", "Hạt mài mòn (đã xác nhận bằng FTIR ở Sri Lanka)", "A", ["Ethylene Propylene Copolymer"]],
  ["Ethylene/Octene Copolymer", "Polyolefin", "Bột, tạo kết cấu", "A", []],
  ["Polyvinyl Chloride", "PVC", "Hạt (từng phát hiện trong sản phẩm tẩy da chết)", "A", ["PVC"]],
  ["HDI/Trimethylol Hexyllactone Crosspolymer", "PU dạng bột", "Bột làm mờ, cảm giác mịn (tên không có chữ “polyurethane”)", "A", []],
  ["HDI/PPG/Polycaprolactone Crosspolymer", "PU dạng bột", "Bột đàn hồi, làm mờ", "A", []],
  ["Methyl Methacrylate/Glycol Dimethacrylate Crosspolymer", "PMMA khâu mạng", "Vi cầu hấp phụ dầu", "A", []],
  ["Styrene/Acrylates/Ammonium Methacrylate Copolymer", "Styren-acrylat", "Chất làm đục dạng hạt latex", "A", []],
  ["Polymethyl Methacrylate/Acrylates Copolymer", "PMMA biến tính", "Vi cầu", "A", []],
  ["Melamine/Formaldehyde Resin", "Nhựa melamin", "Vỏ bao nang hương liệu (EU: lộ trình 2029)", "A", ["Melamine Formaldehyde Resin"]],
  ["Polyamide-3", "Polyamit", "Tạo gel dầu, tạo màng", "B", []],
  ["Polyamide-8", "Polyamit", "Tạo gel dầu", "B", []],
  ["Polyamide-1", "Polyamit", "Tạo gel dầu (son)", "B", []],
  ["Polyimide-1", "Polyimit", "Tạo màng (tóc, trang điểm)", "B", []],
  ["Polyvinyl Acetate", "PVAc", "Tạo màng", "B", ["PVAc"]],
  ["Polyvinyl Butyral", "PVB", "Tạo màng (sơn móng)", "B", []],
  ["Nitrocellulose", "Cellulose nitrat", "Tạo màng sơn móng (ngoại lệ tạo màng)", "B", ["Cellulose Nitrate"]],
  ["Cellulose Acetate Butyrate", "Cellulose biến tính", "Tạo màng sơn móng", "B", []],
  ["Tosylamide/Formaldehyde Resin", "Nhựa tosylamit", "Tạo màng sơn móng", "B", []],
  ["Acrylates/Dimethicone Copolymer", "Acrylat-silicone", "Tạo màng chống trôi", "B", []],
  ["Acrylates/Polytrimethylsiloxymethacrylate Copolymer", "Acrylat-silicone", "Tạo màng lâu trôi", "B", []],
  ["Acrylates/Ethylhexyl Acrylate Copolymer", "Copolyme acrylat", "Tạo màng", "B", []],
  ["Acrylates/Octylacrylamide Copolymer", "Copolyme acrylat", "Tạo màng, cố định tóc", "B", []],
  ["Polyacrylate Crosspolymer-6", "Polyacrylat khâu mạng", "Làm đặc", "B", []],
  ["Ammonium Acryloyldimethyltaurate/VP Copolymer", "Copolyme taurat", "Làm đặc dạng gel", "B", []],
  ["Hydrogenated Styrene/Butadiene Copolymer", "Copolyme styren", "Tạo gel dầu", "B", []],
  ["Hydrogenated Styrene/Isoprene Copolymer", "Copolyme styren", "Tạo gel dầu", "B", []],
  ["VP/Eicosene Copolymer", "Copolyme vinylpyrrolidon", "Tạo màng chống nước", "B", ["PVP/Eicosene Copolymer"]],
  ["VP/Hexadecene Copolymer", "Copolyme vinylpyrrolidon", "Tạo màng chống nước", "B", ["PVP/Hexadecene Copolymer"]],
  ["Polysilicone-11", "Elastomer silicone", "Gel/bột làm mờ", "B", []],
  ["Diphenyl Dimethicone/Vinyl Diphenyl Dimethicone/Silsesquioxane Crosspolymer", "Bột silicone", "Bột làm mờ", "B", []],
  ["Synthetic Wax", "Sáp polyethylene tổng hợp", "Tạo cấu trúc (son, mascara); bản chất là PE phân tử thấp", "B", []],
  ["Polyethylene Wax", "Sáp PE", "Tạo cấu trúc", "B", []],
  ["Hydrogenated Polyisobutene", "Polyme lỏng", "Làm mềm (lỏng)", "C", []],
  ["Polyisobutene", "Polyme lỏng", "Tạo độ dính, bóng", "C", []],
  ["Polysorbate 20", "Chất nhũ hóa tan", "Nhũ hóa (không phải vi nhựa)", "C", ["Polysorbate-20"]],
  ["Calcium Aluminum Borosilicate", "Thủy tinh", "Nhũ khoáng/thủy tinh, KHÔNG phải nhựa", "C", []],
  ["Microcrystalline Cellulose", "Polyme tự nhiên", "Hạt mài mòn thay thế", "C", []]
];
