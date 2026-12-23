# Đưa ứng dụng "Khảo sát vi nhựa" lên CH Play (Google Play)

Ứng dụng Android được đóng gói từ chính trang web `https://dungluuviet-rgb.github.io/KS-vi-nhua-INCI/`, theo dạng Trusted Web Activity. Mỗi lần cập nhật trang trên GitHub, ứng dụng trên điện thoại tự nhận bản mới, không phải nộp lại lên CH Play. Chỉ cần nộp lại khi đổi tên, biểu tượng hoặc cấu hình gói.

Thứ tự công việc:

| Bước | Ai làm | Thời gian |
|---|---|---|
| 1. Tạo tài khoản Play Console | Thầy | 1–3 ngày (chờ xác minh danh tính) |
| 2. Tạo gói Android bằng PWABuilder | Thầy (hoặc Claude làm qua trình duyệt nếu thầy cho phép) | 10 phút |
| 3. Liên kết trang web với ứng dụng (Digital Asset Links) | Claude, sau khi thầy tạo một kho GitHub | 5 phút |
| 4. Tạo ứng dụng và trang giới thiệu trên Play Console | Thầy, dùng nội dung soạn sẵn bên dưới | 1 giờ |
| 5. Thử nghiệm kín với ít nhất 12 người trong 14 ngày | Thầy và nhóm | 14 ngày |
| 6. Xin phát hành chính thức | Thầy | Google duyệt vài ngày |

---

## Bước 1. Tài khoản Play Console

1. Vào https://play.google.com/console/signup bằng tài khoản Google (nên dùng cùng Gmail đang quản lý Google Sheet).
2. Chọn loại tài khoản:
   - **Cá nhân (Personal):** đăng ký nhanh. Nhưng tài khoản cá nhân mới phải **thử nghiệm kín với ít nhất 12 người, liên tục 14 ngày** trước khi được phát hành chính thức (bước 5).
   - **Tổ chức (Organization):** không phải qua bước 12 người / 14 ngày, nhưng cần mã **D-U-N-S** của đơn vị (Trường/Khoa) và xác minh tổ chức, thường mất vài tuần. Chỉ chọn nếu Trường đồng ý đứng tên.
3. Trả phí đăng ký **25 USD, một lần duy nhất** (thẻ Visa/Mastercard, không nhận thẻ trả trước). Chuẩn bị giấy tờ tùy thân để Google xác minh.

## Bước 2. Tạo gói Android bằng PWABuilder

1. Mở https://www.pwabuilder.com, dán địa chỉ `https://dungluuviet-rgb.github.io/KS-vi-nhua-INCI/`, bấm **Start**.
2. Bấm **Package for stores**, chọn **Android → Generate Package**. Ở phần tùy chọn (*Options*) điền:
   - **Package ID:** `io.github.dungluuviet_rgb.ksvinhua` (không đổi được sau khi đã đưa lên CH Play)
   - **App name:** `Khảo sát vi nhựa trong mỹ phẩm`
   - **Launcher name:** `Vi nhựa INCI`
   - **App version:** `1.0.0`, **Version code:** `1`
   - **Signing key:** chọn **Create new**, điền họ tên, đơn vị (ví dụ "HUS VNU"), mã nước `VN`. Để PWABuilder tự tạo mật khẩu.
   - Các mục khác giữ mặc định.
3. Bấm **Download Package**. Tệp zip tải về gồm:
   - `*.aab`: gói để nộp lên CH Play
   - `*.apk`: gói cài thử trực tiếp trên điện thoại Android
   - `signing.keystore` và `signing-key-info.txt`: **khóa ký ứng dụng và mật khẩu**
   - `assetlinks.json`: tệp liên kết trang web với ứng dụng (dùng ở bước 3)

> **Cất kỹ `signing.keystore` và `signing-key-info.txt`** (ví dụ trong Google Drive riêng, không đưa lên GitHub, không gửi qua chat). Mỗi lần cập nhật gói đều cần khóa này.

## Bước 3. Liên kết trang web với ứng dụng

Bước này để ứng dụng mở toàn màn hình, không hiện thanh địa chỉ trình duyệt. Google yêu cầu tệp `assetlinks.json` nằm ở **gốc tên miền**: `https://dungluuviet-rgb.github.io/.well-known/assetlinks.json`. Trang khảo sát hiện nằm ở thư mục con, nên cần thêm một kho riêng cho gốc tên miền.

1. Trên GitHub, tạo kho mới tên **đúng** là `dungluuviet-rgb.github.io` (Public, tích *Add a README file*). Cho Claude quyền vào kho này (https://github.com/settings/installations → Claude → Configure).
2. Gửi Claude nội dung tệp `assetlinks.json` trong gói zip. Tệp này chỉ chứa tên gói và dấu vân tay công khai của khóa, **không** phải mật khẩu. Claude sẽ đưa tệp lên đúng chỗ và bật GitHub Pages cho kho đó.
3. Sau khi nộp gói ở bước 4, vào Play Console → **Test and release → App integrity → App signing**, sao chép dòng **SHA-256 certificate fingerprint** của *App signing key certificate* và gửi Claude. Claude sẽ thêm dấu vân tay này vào `assetlinks.json`. Lý do: Google ký lại ứng dụng bằng khóa của Google, khác với khóa trong zip.

Nếu bỏ qua bước 3, ứng dụng vẫn chạy được nhưng có một thanh địa chỉ nhỏ ở đầu màn hình.

## Bước 4. Tạo ứng dụng trên Play Console

1. **Create app:** tên `Khảo sát vi nhựa trong mỹ phẩm`, ngôn ngữ mặc định *Vietnamese – vi*, loại *App*, *Free*. Đánh dấu đồng ý các điều khoản.
2. **Main store listing**, dán nội dung soạn sẵn ở cuối tệp này. Hình ảnh nằm trong thư mục `cua-hang/` của kho:
   - App icon: `cua-hang/icon-512.png`
   - Feature graphic: `cua-hang/feature-graphic-1024x500.png`
   - Phone screenshots: `cua-hang/phone-1.png`, `cua-hang/phone-2.png` (CH Play yêu cầu tối thiểu 2 ảnh; nên chụp thêm từ điện thoại khi dùng thật)
3. **App content (Nội dung ứng dụng):**
   - **Privacy policy:** `https://dungluuviet-rgb.github.io/KS-vi-nhua-INCI/chinh-sach-bao-mat.html`. Trước đó điền email liên hệ vào `LIEN_HE` trong `config.js` (hoặc nhờ Claude điền).
   - **Ads:** No, ứng dụng không có quảng cáo.
   - **App access:** chọn *All or some functionality is restricted* và cấp cho Google một tài khoản thử: thêm một dòng vào trang tính ThanhVien (ví dụ email `play-review@…`, họ tên "Google Review", mã riêng), rồi điền email và mã đó vào ô hướng dẫn cho người duyệt.
   - **Content rating:** trả lời bảng hỏi, chọn danh mục *Reference, News, or Educational*; các câu về bạo lực, nội dung nhạy cảm, mua bán đều trả lời *No*.
   - **Target audience:** chọn *18 trở lên* (hoặc 16+ nếu có học sinh dùng), *không* nhắm đến trẻ em.
   - **Data safety:** xem bảng dưới.
   - **Government apps:** No. **Financial features:** none. **Health:** none.
4. **Test and release → Closed testing → Create track**, tải lên tệp `.aab`, đặt tên bản phát hành `1.0.0`, ghi chú "Bản thử nghiệm đầu tiên".

### Trả lời mục Data safety

| Câu hỏi | Trả lời |
|---|---|
| Ứng dụng có thu thập hoặc chia sẻ dữ liệu người dùng không? | Yes |
| Dữ liệu có được mã hóa khi truyền đi không? | Yes (HTTPS) |
| Người dùng có thể yêu cầu xóa dữ liệu không? | Yes (liên hệ trưởng nhóm, ghi trong chính sách bảo mật) |
| **Personal info → Name, Email address** | Collected; không chia sẻ; bắt buộc với thành viên gửi phiếu; mục đích: *App functionality*, *Account management* |
| **Photos and videos → Photos** | Collected; không chia sẻ; tùy chọn (người dùng chọn gửi ảnh nhãn); mục đích: *App functionality* |
| **App activity → Other user-generated content** | Collected (thông tin phiếu mẫu); không chia sẻ; mục đích: *App functionality* |
| Location, Contacts, Financial info, Health, Messages, Device IDs | Not collected |

## Bước 5. Thử nghiệm kín (12 người × 14 ngày)

1. Trong *Closed testing → Testers*, tạo danh sách email (Gmail) của **ít nhất 12 người**, nên 15–20 người để dự phòng: sinh viên, học viên cao học, đồng nghiệp trong nhóm.
2. Gửi họ đường link tham gia thử nghiệm (*Copy link*). Mỗi người mở link, bấm **Become a tester**, rồi cài ứng dụng **từ CH Play** (không cài file apk gửi tay).
3. Mọi người giữ ứng dụng **liên tục 14 ngày** và thỉnh thoảng mở dùng (soát vài nhãn, gửi vài phiếu thử). Nếu số người đang tham gia tụt dưới 12, thời gian 14 ngày có thể bị tính lại.
4. Hạn chế tải bản mới lên giữa chừng.

## Bước 6. Xin phát hành chính thức

Sau 14 ngày, vào **Dashboard → Apply for production**, trả lời các câu hỏi về đợt thử nghiệm: bao nhiêu người, họ dùng thế nào, đã sửa gì. Google duyệt thường mất vài ngày. Sau khi được duyệt, tạo bản phát hành *Production* từ bản đã thử.

---

## iPhone và iPad

Trên iPhone **không cần lên App Store**. Người dùng mở trang bằng **Safari**, bấm nút **Chia sẻ** rồi chọn **Thêm vào MH chính**. Ứng dụng sẽ có biểu tượng riêng, mở toàn màn hình, chụp ảnh bằng camera và đọc nhãn khi mất mạng (sau khi đã bấm "Tải bộ đọc nhãn để dùng offline"). Trên trang, khi mở bằng iPhone sẽ có dòng hướng dẫn này.

Không khuyên đưa lên App Store lúc này, vì:
- Cần tham gia **Apple Developer Program, 99 USD mỗi năm**, và cần máy Mac có Xcode để dựng gói.
- Apple thường **từ chối ứng dụng chỉ bọc trang web** (điều khoản 4.2 *Minimum Functionality*), trừ khi có thêm chức năng gốc đáng kể.
- Tổ chức giáo dục được công nhận có thể xin miễn phí thành viên, nhưng phải đăng ký dưới tên Trường, cần mã D-U-N-S.

Nếu sau này dự án cần bản iOS chính thức (ví dụ thêm chức năng gốc như quét mã vạch sản phẩm), có thể tính lại.

---

## Nội dung soạn sẵn cho trang CH Play

**Tên ứng dụng (≤ 30 ký tự):**
Khảo sát vi nhựa trong mỹ phẩm

**Mô tả ngắn (≤ 80 ký tự):**
Chụp nhãn mỹ phẩm, đọc thành phần INCI và sàng lọc vi nhựa ngay trên điện thoại.

**Mô tả đầy đủ:**
Khảo sát vi nhựa trong mỹ phẩm là ứng dụng phục vụ nghiên cứu khoa học của Khoa Địa chất, Trường Đại học Khoa học Tự nhiên – ĐHQG Hà Nội, giúp nhận biết các polyme tổng hợp (vi nhựa) được ghi trên nhãn mỹ phẩm và sản phẩm chăm sóc cá nhân.

Chức năng chính:
• Chụp hoặc chọn ảnh nhãn, đọc danh sách thành phần INCI ngay trên điện thoại, dùng được cả khi không có mạng.
• Đối chiếu từng thành phần với danh mục gần 90 tên INCI chia ba tầng: A (mặc định là vi nhựa dạng hạt rắn như Polyethylene, Nylon-12, PMMA), B (cần xác minh dạng tồn tại như Acrylates Copolymer, Carbomer) và C (polyme tan hoặc lỏng, ngoài phạm vi).
• Nhận ra cả tên bị đọc sai chính tả, tên dính liền và các từ mô tả hạt như "microbeads", "hạt massage", "glitter".
• Tra cứu nhanh một thành phần bất kỳ.
• Xem mốc hạn chế vi nhựa theo Quy định (EU) 2023/2055 và đề xuất lộ trình cho Việt Nam theo từng nhóm sản phẩm.
• Lập báo cáo sàng lọc cho từng mẫu.
• Dành cho thành viên nhóm khảo sát: điền phiếu mẫu (mã mẫu, nơi mua, giá, xuất xứ…), gửi phiếu kèm ảnh về bảng dữ liệu của nhóm; phiếu được lưu trên máy khi mất mạng và tự gửi khi có mạng.

Lưu ý: kết luận của ứng dụng là sàng lọc theo tên thành phần trên nhãn. Tên INCI không cho biết dạng hạt, kích thước hay hàm lượng; để khẳng định có vi nhựa cần phân lập hạt và phân tích bằng FTIR hoặc Raman trong phòng thí nghiệm.

Ứng dụng không có quảng cáo và không thu thập vị trí hay danh bạ.

**Danh mục:** Education (Giáo dục)
**Thẻ gợi ý:** Education, Reference
**Email liên hệ hiển thị trên CH Play:** (email của thầy hoặc của nhóm)
**Trang web:** https://dungluuviet-rgb.github.io/KS-vi-nhua-INCI/
