# Hướng dẫn đưa trang khảo sát vi nhựa lên mạng

Trang gồm hai phần:

- **Trang web** (thư mục này): chạy miễn phí trên GitHub Pages, địa chỉ dạng `https://ten-tai-khoan.github.io/...`.
- **Máy chủ nhận phiếu** (`apps-script/Code.gs`): một Google Apps Script gắn với Google Sheet của thầy. Dữ liệu được ghi vào trang tính, ảnh nhãn được lưu vào một thư mục Google Drive.

Toàn bộ mất khoảng 20–30 phút. Làm theo thứ tự bước 1 → 4.

> Nên dùng **tài khoản Gmail cá nhân** cho bước 1–2. Tài khoản email trường (Google Workspace) có thể bị quản trị viên chặn tùy chọn "Bất kỳ ai" khi triển khai ứng dụng web.

---

## Bước 1. Tạo Google Sheet và dán mã máy chủ

1. Vào https://sheets.google.com, tạo một bảng tính trống, đặt tên, ví dụ *Khảo sát vi nhựa mỹ phẩm*.
2. Mở menu **Tiện ích mở rộng → Apps Script**.
3. Xóa đoạn mã có sẵn, dán **toàn bộ nội dung tệp `apps-script/Code.gs`**, rồi bấm biểu tượng **Lưu** (Ctrl+S).
4. Ở thanh công cụ, chọn hàm **`setup`** trong ô chọn hàm, bấm **Chạy**.
5. Lần đầu Google hỏi quyền: **Xem lại quyền** → chọn tài khoản → **Nâng cao** → **Đi tới … (không an toàn)** → **Cho phép**.
   Cảnh báo "không an toàn" xuất hiện vì đây là mã thầy tự viết, chưa qua Google duyệt; mã chỉ đọc ghi bảng tính này và tạo một thư mục ảnh trong Drive của thầy.
6. Quay lại bảng tính, sẽ có hai trang tính:
   - **DuLieu**: mỗi phiếu gửi lên là một dòng. Bốn cột cuối (màu hồng) để trống, dành cho kết quả phòng thí nghiệm: phân lập hạt, polyme xác nhận bằng FTIR/Raman, mật độ hạt/g, ghi chú.
   - **ThanhVien**: danh sách người được nhập liệu. Dòng 2 là tài khoản của thầy, với **mã truy cập ở ô C2**.

## Bước 2. Triển khai máy chủ thành ứng dụng web

1. Trong Apps Script, bấm **Triển khai → Tùy chọn triển khai mới**.
2. Bấm biểu tượng bánh răng cạnh "Chọn loại", chọn **Ứng dụng web**.
3. Điền:
   - Mô tả: `Máy chủ khảo sát vi nhựa`
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm **Triển khai**, rồi **sao chép URL ứng dụng web** (kết thúc bằng `/exec`).
5. Thử: dán URL đó vào trình duyệt. Nếu thấy dòng chữ `{"ok":true,"app":"khao-sat-vi-nhua",...}` là máy chủ đã chạy.

"Bất kỳ ai" nghĩa là trang web gọi được máy chủ, **không** có nghĩa ai cũng xem được dữ liệu. Muốn gửi phiếu phải có email và mã truy cập đúng trong trang tính ThanhVien. Bảng tính và thư mục ảnh vẫn chỉ thầy (và người thầy chia sẻ) mở được.

## Bước 3. Đưa trang web lên GitHub Pages

1. Tạo tài khoản tại https://github.com (miễn phí) nếu chưa có.
2. Bấm **New repository** (dấu + ở góc trên phải → New repository):
   - Repository name: ví dụ `vinhua` (khi đó địa chỉ trang là `https://ten-tai-khoan.github.io/vinhua/`).
     Nếu đặt tên đúng là `ten-tai-khoan.github.io` thì địa chỉ là `https://ten-tai-khoan.github.io/`.
   - Chọn **Public** (GitHub Pages miễn phí yêu cầu kho công khai; trong kho chỉ có mã trang, không có dữ liệu khảo sát).
   - Bấm **Create repository**.
3. Trong kho vừa tạo, bấm **uploading an existing file** (hoặc **Add file → Upload files**).
4. Giải nén gói `.zip`, mở thư mục `vinhua-web`, **kéo thả toàn bộ nội dung bên trong** (gồm `index.html`, `config.js`, `manifest.webmanifest`, `icon.svg`, thư mục `ocr`, thư mục `apps-script`, các tệp `.md` và `LICENSE-tesseract.txt`) vào trang tải lên. Thư mục `ocr` phải giữ nguyên tên và cả 6 tệp bên trong.
   Không cần tải tệp `.zip` lên.
5. Bấm **Commit changes**.
6. Vào **Settings → Pages**. Ở mục *Build and deployment*: Source = **Deploy from a branch**; Branch = **main**, thư mục **/(root)**, bấm **Save**.
7. Chờ 1–2 phút, tải lại trang Settings → Pages, sẽ thấy dòng *Your site is live at https://…*. Mở thử.

## Bước 4. Nối trang web với máy chủ

1. Trong kho GitHub, mở tệp **`config.js`**, bấm biểu tượng bút chì (Edit).
2. Dán URL ở bước 2 vào giữa hai dấu nháy của `API_URL`:
   ```js
   API_URL: "https://script.google.com/macros/s/……/exec",
   ```
   Có thể sửa `TEN_DU_AN` và `DON_VI` theo ý.
3. Bấm **Commit changes**. Sau khoảng một phút, tải lại trang web (trên điện thoại có thể cần đóng hẳn tab rồi mở lại).
4. Đăng nhập bằng email của thầy và mã ở ô C2 trang tính ThanhVien, rồi gửi thử một phiếu. Dòng mới sẽ xuất hiện trong trang tính DuLieu, ảnh nằm trong thư mục Drive *Anh nhan - Khao sat vi nhua*.

---

## Quản lý thành viên

- **Thêm người:** ở trang tính ThanhVien, điền Email và Họ tên vào dòng mới. Có thể tự gõ mã truy cập, hoặc để trống rồi vào Apps Script chạy hàm **`taoMaChoThanhVienMoi`** để sinh mã 8 ký tự. Gửi mã riêng cho từng người (Zalo, email).
- **Khóa người:** đổi cột Trạng thái thành `Khóa`. Lần gửi tiếp theo của họ sẽ bị từ chối.
- **Vai trò:** `quan ly` thấy danh sách phiếu của mọi người trong mục "Phiếu tôi đã gửi"; `thanh vien` chỉ thấy phiếu của mình.
- Nhập sai mã quá 8 lần trong 15 phút thì email đó bị chặn tạm thời.
- Không cần triển khai lại khi thêm hoặc khóa thành viên.


## Quản lý danh mục INCI (trang tính DanhMuc)

Danh mục tên INCI dùng để sàng lọc nằm trong trang tính **DanhMuc**. Sửa ở đây là mọi máy dùng ứng dụng nhận danh mục mới, không phải sửa mã hay triển khai lại.

- **Tạo lần đầu:** trong Apps Script chạy hàm **`taoDanhMuc`** (chỉ một lần; hàm không ghi đè nếu trang tính đã có dữ liệu).
- **Các cột:** Tên INCI · Polyme/viết tắt · Chức năng · **Tầng** (chỉ nhận A, B hoặc C) · **Tên khác** (cách nhau bằng dấu `;`, ví dụ `Nylon 12; Polyamide-12`) · Nguồn, ghi chú · **Dùng** (`Không` để tạm bỏ một dòng mà không xóa).
- **Thêm tên mới:** thêm một dòng ở cuối. **Đổi tầng:** sửa cột Tầng.
- Ứng dụng tải danh mục mỗi lần mở khi có mạng, và giữ bản cuối cùng để dùng khi mất mạng.
- **Phiên bản danh mục** (dạng `dm-3fa9c210`) do máy chủ tự tính từ nội dung: sửa bất kỳ ô nào thì mã đổi. Mỗi phiếu ghi phiên bản đã dùng vào cột cuối của trang tính DuLieu, để khi viết bài báo biết phiếu nào được sàng lọc theo danh mục nào. Nên ghi lại ngày và lý do mỗi lần sửa ở cột "Nguồn, ghi chú".
- Các quy tắc theo họ tên (Nylon-x, Polyurethane-x, PEG-x, Polyquaternium-x…) vẫn nằm trong mã ứng dụng.

## Cách nhóm dùng trang

1. Mở trang trên điện thoại. Có thể chọn **Thêm vào màn hình chính** để dùng như một ứng dụng.
2. Đăng nhập một lần; máy sẽ nhớ.
3. Mỗi mẫu: chụp ảnh nhãn → **Đọc nhãn** → soát lại danh sách INCI → điền thông tin → **Phân tích** → **Gửi phiếu**.
   - Bấm **Tạo** cạnh ô Mã mẫu để sinh mã dạng `HN-NVA-20261213-01` (tỉnh – viết tắt tên người thu – ngày – số thứ tự).
   - **Phiếu mới** giữ lại ngày, tỉnh và loại điểm bán để nhập nhanh nhiều mẫu cùng một điểm.
4. Khi mất mạng (chợ, kho hàng), phiếu được lưu trên máy ở trạng thái *Chờ gửi* và tự gửi khi có mạng lại.

## Khi sửa mã máy chủ về sau

Sửa `Code.gs` xong phải triển khai lại mới có hiệu lực, và **nên giữ nguyên URL**:
**Triển khai → Quản lý các lần triển khai** → biểu tượng bút chì → Phiên bản: **Phiên bản mới** → **Triển khai**.
(Nếu chọn "Tùy chọn triển khai mới", URL sẽ đổi và phải cập nhật lại `config.js`.)

## Gỡ lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Đầu trang báo "Trang chưa được nối với Google Sheet" | `config.js` chưa có `API_URL`, hoặc trình duyệt còn giữ bản cũ: tải lại trang. |
| "Không kết nối được máy chủ" | Kiểm tra mạng; mở URL `/exec` trong trình duyệt xem có ra `{"ok":true…}` không. Nếu hiện trang đăng nhập Google: bước 2 chưa chọn "Bất kỳ ai". |
| "Máy chủ trả dữ liệu không đọc được" | URL trong `config.js` sai (phải kết thúc bằng `/exec`, không phải `/dev`). |
| "Sai email hoặc mã truy cập" | Kiểm tra trang tính ThanhVien: email đúng chính tả, mã không có dấu cách thừa, trạng thái không phải "Khóa". |
| Đọc nhãn sai nhiều | Chụp gần hơn, thẳng góc, đủ sáng, chỉ vùng thành phần; hoặc sửa tay trong ô INCI trước khi gửi. |

## Giới hạn cần biết

- Mã truy cập được nhớ trên điện thoại của người dùng. Ai cầm máy đó có thể gửi phiếu dưới tên họ; khi cần, đổi mã hoặc khóa tài khoản trong trang tính.
- Apps Script và Drive miễn phí có hạn mức theo ngày. Với vài trăm phiếu mỗi ngày thì thoải mái; nếu dự án mở rộng lớn hơn nhiều, nên chuyển sang dịch vụ cơ sở dữ liệu chuyên dụng.
- Kết luận trên trang là **sàng lọc theo tên INCI trên nhãn**. Để khẳng định có vi nhựa cần phân lập hạt và đo FTIR/Raman; điền kết quả vào bốn cột cuối của trang tính DuLieu.
